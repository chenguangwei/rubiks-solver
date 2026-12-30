# Unified Direct On-Object Cube Manipulation Design

Date: 2026-12-30  
Status: Approved by user

## 1. Intent & Why

Previously, interacting with puzzles across SolveJoy was fragmented and indirect:
- **Six Puzzle Trail (`TrailGame`)** and **Pyraminx / Skewb solvers** used `cubing/twisty`'s opaque `TwistyPlayer`, allowing camera orbit only and forcing every move through separate right-panel buttons.
- **2×2 / 4×4 / 5×5 solvers** used React Three Fiber meshes with `OrbitControls` only, requiring manual mode + notation buttons in the side panel.
- **3×3 modes (`PlayCube`)** enabled simplified swipes on only 3 of 7 modes, supported only `U/R/F` faces, had no hover directional affordance, and did not rotate the layer 1:1 during a drag.

The goal is a **single, game-like direct-manipulation paradigm** across all 6 puzzle families (`2×2`, `3×3`, `4×4`, `5×5`, `Pyraminx`, `Skewb`) and all interactive modes: players manipulate the puzzle directly on its surface via **hover floating directional arrows** AND **1:1 real-time drag-to-turn**, while the right-hand card stays focused on goals, hints, progress, and replay.

## 2. Core Interaction Model (Option C — Hybrid Direct Manipulation)

### Desktop (Pointer with Hover)
1. **Hover to reveal**: Moving the pointer onto any turnable sticker immediately highlights the sticker and floats 2–4 crisp translucent directional arrow buttons anchored around that sticker in exact screen-projected tangent directions (`ω × P`).
2. **Layer preview on arrow hover**: Moving from the sticker onto any floating arrow (bridged with a 140ms leave grace period so crossing gaps never flickers) highlights the entire layer that will rotate (including both layers for 4×4/5×5 wide turns `Rw/Uw/...`).
3. **Leave to hide**: Moving off both the puzzle sticker and its floating arrows smoothly hides the gizmo.
4. **Click OR Drag seamlessly**:
   - **Click** a floating arrow button → executes that 90° (cube) or 120° (Pyraminx/Skewb) turn immediately.
   - **Press & drag** a sticker along any valid axis → after a 6px deadzone, locks onto the best-aligned turn axis (cosine alignment ≥ 0.62) and rotates that layer **1:1 with the pointer** with progressive rubber-banding past one full step.
   - **Release**: projects momentum (`current + (v / 1000) * d / (1 - d)`, `d = 0.992`). If projected angle ≥ 35% of a step (or raw drag ≥ 42%), smoothly finishes the turn from the live drag angle (zero jump); otherwise springs smoothly back to 0° (cancel).
   - **Wrong move in quiz/trail modes**: if the parent rejects the move (state unchanged), the layer performs a tactile rubber-band bounce back to 0° while displaying the coach alert.
5. **Camera orbit**: Dragging empty space around the puzzle, right-button dragging, or dragging a non-turnable center sticker (`3×3` / `5×5` centers) smoothly orbits the 3D view.

### Touch / Mobile (No Hover)
- **Direct swipe** on any turnable sticker rotates the layer 1:1 immediately and snaps/cancels on release.
- **Tap** on a turnable sticker pins the floating directional arrows on that sticker; tapping an arrow executes the move, tapping empty space dismisses it. (Preserves Lesson 1's `tapTargetMove` shortcut on the gold-framed white edge.)

### Right-Side Panel Strategy (Option 1)
- Primary side-panel turn button pads (`TrailGame`, `LessonBoard`, `CourseBoard`, `PartyBoard`, `BlindGame`, `LanternGame`, and solver manual pads) are collapsed inside a unified, accessible `<AssistControls>` disclosure (`<details className="assist-controls">`) closed by default.
- Coaching controls (mission, progress, hints, replay, demo, undo after mistake, physical-cube step confirmation) remain directly visible.
- Keyboard shortcuts (`U R F D L B` + `Shift`, Arrow keys, `Home`) remain active.

## 3. Architecture Across All 6 Puzzles

| Puzzle | Renderer | Modes Using It | Direct Manipulation |
|---|---|---|---|
| `3×3` | Upgraded `PlayCube.tsx` (SVG 3D) | Lessons, Daily, Course, Party, Blind, Lantern, 3×3 Solver, Trail (`333`) | All 6 faces (`U/D/R/L/F/B`), floating gizmo, layer highlight, 1:1 drag + spring |
| `2×2` | Upgraded `MiniCube3D.tsx` (R3F Three.js) | 2×2 Solver, Trail (`222`) | All 6 faces, floating gizmo, layer highlight, 1:1 drag + spring |
| `4×4` | Upgraded `Cube4443D.tsx` (R3F Three.js) | 4×4 Solver, Trail (`444`) | Outer rings = single layers (`R/U/F/L/D/B`), inner rings = wide layers (`Rw/Uw/...`), floating gizmo, 1:1 drag |
| `5×5` | Upgraded `Cube5553D.tsx` (R3F Three.js) | 5×5 Solver, Trail (`555`) | Outer rings = single, inner rings = wide, center strips = orbit, floating gizmo, 1:1 drag |
| `Pyraminx` | New `PatternPuzzle3D.tsx` (R3F Three.js + `cubing/puzzle-geometry`) | Pyraminx Solver, Trail (`pyraminx`) | Tips (`u/r/l/b`) + corners/edges (`U/R/L/B`), ±120° floating gizmo & 1:1 drag |
| `Skewb` | New `PatternPuzzle3D.tsx` (R3F Three.js + `cubing/puzzle-geometry`) | Skewb Solver, Trail (`skewb`) | WCA corner axes (`U/R/L/B`), ±120° floating gizmo & 1:1 drag |

## 4. Shared Modules

1. `src/directTurn.ts`: Pure math for 3D tangent projection (`ω × P`), NxN candidate move generation (2×2/3×3/4×4/5×5), drag axis matching, rubber-banding, momentum projection, and non-overlapping floating arrow layout.
2. `src/DirectGizmo.tsx` + `src/DirectGizmo.css`: Translucent floating directional arrow buttons + collapsible `<AssistControls>` component. Respects `prefers-reduced-motion` and `prefers-reduced-transparency`.
3. `src/patternGeometry.ts`: Pure geometry/state bridge extracting exact 3D sticker polygons, solid backing faces, piece membership, and verified rotation axes from `cubing/puzzle-geometry` for Pyraminx and Skewb.
4. `src/r3fDirectControl.tsx`: Reusable React Three Fiber pointer/hover/drag/camera-projection controller shared by `MiniCube3D`, `Cube4443D`, `Cube5553D`, and `PatternPuzzle3D`.

## 5. Non-Goals & Anti-Goals
- Do not break existing puzzle solvers, share URLs, relay codes, camera scanners, or themes.
- Do not spoil answers in quiz/trail/guided modes by only showing the single "correct" arrow; all legal directions on the hovered sticker are shown unless an explicit hint is active.
- Do not trap keyboard or screen-reader users without fallback controls.
