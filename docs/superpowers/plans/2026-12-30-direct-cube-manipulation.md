# Unified Direct Cube Manipulation Implementation Plan

**Goal:** Deliver unified direct on-object manipulation (hover floating directional arrows + 1:1 real-time drag rotation + touch tap/swipe + clean collapsed side-panel fallback) across all 6 puzzle types (`2×2`, `3×3`, `4×4`, `5×5`, `Pyraminx`, `Skewb`) and all game/solver modes.

**Architecture:** Extract pure 3D tangent-projection, drag physics, rubber-banding, and gizmo layout math into `src/directTurn.ts`; share one translucent `<DirectGizmo />` and `<AssistControls />` UI (`src/DirectGizmo.tsx`); upgrade SVG `PlayCube.tsx` for all 3×3 experiences; build a reusable R3F direct-control bridge (`src/r3fDirectControl.tsx`) powering `MiniCube3D`, `Cube4443D`, `Cube5553D`, and a new native Three.js `PatternPuzzle3D` (backed by `cubing/puzzle-geometry` in `src/patternGeometry.ts`); replace `TwistyPlayer` in `TrailGame` and `PatternPuzzleSolverPage` so all 6 puzzles share one cohesive experience.

**Tech Stack:** React 19, TypeScript, Three.js, `@react-three/fiber`, `@react-three/drei`, `cubing/puzzle-geometry`, `cubing/puzzles`, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-30-direct-cube-manipulation-design.md`

## Global Constraints
- Respect `reducedMotion` and `prefers-reduced-motion` / `prefers-reduced-transparency`.
- Preserve all 5 cube themes (`classic`, `lunar`, `plush`, `ocean`, `cosmos`), URL routes, share codes, and i18n (zh/en/ja/ko/fr).
- Keep all right-side primary turn buttons tucked inside collapsed `<AssistControls>` for keyboard/a11y fallback while keeping coaching/status buttons visible.
- All 6 puzzles must work without WebGL crashes in jsdom tests.

## Review Focus
1. Camera orbited 180° / upside down: floating arrows and drag directions must still match true screen motion (`ω × P` projected through live view matrix).
2. Hover bridge from sticker to floating arrow: 140ms leave grace prevents premature dismissal when cursor crosses the gap.
3. Wrong-move rejection in `TrailGame`: layer bounces back smoothly to 0° instead of freezing mid-turn.
4. Touch devices (no hover): dragging immediately rotates 1:1; tapping reveals floating arrows; tapping empty space dismisses them.
5. Paint mode in 3×3 solver (`onPaint` set): hover gizmo and drag-turn are suppressed so clicking paints stickers cleanly.

---

### Task 1: Shared Direct-Turn Math & Floating Gizmo UI
- Create `src/directTurn.ts` and `src/directTurn.test.ts` covering:
  - `computeScreenTangent`, `cube333StickerOptions` (all 6 faces), `nxnStickerOptions` (2×2/4×4/5×5 single + wide layers)
  - `matchDragOption`, `rubberbandAngle`, `projectReleaseAngle`, `buildFloatingArrows`
- Create `src/DirectGizmo.tsx` and `src/DirectGizmo.css` with:
  - `<DirectGizmo />` floating translucent directional arrow buttons + layer preview callbacks
  - `<AssistControls />` collapsible right-panel fallback disclosure with localized labels (zh/en/ja/ko/fr)

### Task 2: Upgrade `PlayCube.tsx` (All 3×3 Modes)
- Integrate `directTurn.ts` + `<DirectGizmo />` into `src/PlayCube.tsx`:
  - All 6 faces (`U, R, F, D, L, B`) hover gizmo + 1:1 live drag rotation + velocity-aware spring finish/bounce-back
  - Hovering an arrow highlights the full rotating layer
  - Touch tap pins gizmo; blank space / center sticker / right-click orbits camera
  - Enable direct turns whenever `onMove` is passed (unless `onPaint` or `diagram`)

### Task 3: Native Pyraminx & Skewb Geometry + Shared R3F Direct-Control Engine
- Create `src/patternGeometry.ts` and `src/patternGeometry.test.ts`:
  - Extracts exact 3D sticker polygons, solid faces, move axes/angles, and live `CubingPatternState` sticker color mapping for Pyraminx and Skewb (verified against `cubing/puzzles` `kpuzzle`)
- Create `src/r3fDirectControl.tsx`:
  - Projects hovered/tapped 3D stickers & tangent directions to canvas-relative 2D coordinates for `<DirectGizmo />`
  - Handles 1:1 Three.js layer group rotation during drag, orbit lock/unlock, momentum finish, and bounce-back
- Create `src/PatternPuzzle3D.tsx` for Pyraminx & Skewb using `patternGeometry.ts` + `r3fDirectControl.tsx`
- Upgrade `MiniCube3D.tsx` (2×2), `Cube4443D.tsx` (4×4), `Cube5553D.tsx` (5×5) to integrate `r3fDirectControl.tsx` + `<DirectGizmo />`

### Task 4: Unify `TrailGame` and All Game & Solver Pages
- Update `TrailGame.tsx` to render native interactive 3D models for all 6 puzzles (`222`, `333`, `444`, `555`, `pyraminx`, `skewb`) with direct `onMove={guess}` and move right-card buttons into `<AssistControls>`
- Update `PatternPuzzleSolverPage.tsx` to render `PatternPuzzle3D` with direct `onMove`
- Update `MiniCubeSolverPage.tsx` (support full move strings including `'`/`2`), `Cube444SolverPage.tsx`, `Cube555SolverPage.tsx`, `PuzzleStage.tsx` so direct on-cube manipulation is always active
- Update `LessonBoard.tsx`, `CourseBoard.tsx`, `PartyBoard.tsx`, `BlindGame.tsx`, `LanternGame.tsx`, `App.tsx` so direct on-cube manipulation is enabled everywhere and redundant right-panel turn pads are collapsed inside `<AssistControls>`

### Task 5: Comprehensive Tests & Strict End-to-End Acceptance Verification
- Add unit tests for `directTurn.ts`, `patternGeometry.ts`, `PlayCube` hover gizmo + 6-face 1:1 drag + touch tap, and `TrailGame` direct manipulation across all 6 puzzles
- Update existing board tests to verify both primary direct-cube interaction and collapsed `<AssistControls>` fallback
- Run `npm test -- --run`, `npm run lint`, `npm run build`
- Start dev server and visually & interactively verify all 6 puzzles and key modes in the live browser
