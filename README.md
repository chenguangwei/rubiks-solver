# SolveJoy

SolveJoy teaches 3x3 cube moves with six warm-ups, a seven-stage full solve and a daily puzzle. Try six twisty puzzles or team up for three cooperative games. Image processing, cube editing, validation, solving and progress storage all run in the browser.

## Core workflow

Use **Full solve**, **Party** or **Cube Solver** in the header. **Guide** opens a seven-stage 3×3 walkthrough or a short interactive example for each of the other five puzzles. The logo returns to the warm-ups.

1. **Learn** at `/`. Swipe the gold-framed white sticker up or press the highlighted button to finish the cross. Then align the top layer, try a half turn and combine moves. A demo plays the next move and reverses it. Stars are saved on this device.
2. **Practice on a real cube** from any lesson. Hold a solved 3x3 white up and green toward you, then copy the setup turns. The first lesson uses a single setup move for the physical exercise.
3. **Try the daily puzzle** at `/?mode=daily`. Reverse a five-turn scramble using the front, right and upper faces. The puzzle is selected by the device's local calendar date.
4. **Solve your own cube** at `/?mode=solve`. Scan all six faces, paint stickers, import a flat net, or generate a legal scramble. Share links containing a valid `#state=` open the solver.
5. **Follow moves** with step controls or autoplay. Drag to inspect the cube. In practice, tap a face or focus the cube and use U, R, F, D, L or B. Hold Shift for the inverse. Use Home to restore the view.

To test file import, choose **Import net** → **Choose image** and select [the sample cross](docs/3x3-example.png). It shows the scramble `R U R'`. For a physical 3×3, choose **Scan 6 faces** and follow the orientation prompts. One photograph cannot show all six faces. Use **Paint** to correct colors before solving.

## Full solve

Open `/?mode=course` for a continuous layer-by-layer solve. The guided run starts with a ten-turn scramble selected so that all seven milestones require work. Hold white up and green in front even as the camera moves. A clockwise turn is judged from directly outside the named face.

1. Collect a daisy under the yellow center, then flip aligned white edges up to make the white cross.
2. Insert the four white corners.
3. Match middle-layer edges with their side centers.
4. Orient yellow edges to make a cross on the bottom.
5. Match the side colors of the yellow edges.
6. Position the yellow corners by their three colors.
7. Twist each corner at bottom front right and align the bottom to finish.

Each stage checks the cube itself and includes a short recognition question. Open a stage on the trail for three playable examples. Demonstrations do not advance the saved run. A solo run uses a new shuffle, accepts any legal sequence and can switch back to a guide from the current position.

For real cubes, start solved and copy the setup or scan/paint an existing scramble. Confirm each physical turn manually in guided mode, or enter the move in solo mode. Compare the six faces and correct the position if the physical and virtual cubes diverge. The browser stores the current run locally. There is no continuous camera tracking.

## Six puzzle trail

Pick a puzzle below the warm-ups or open `/?mode=trail&cube=222`. Watch one to three turns, then undo them from the end using the two direction buttons. Replay restarts the round. Each puzzle earns one stamp on this device.

Try the 2×2, 3×3, Pyraminx, Skewb, 4×4 and 5×5 in any order. The last two introduce wide turns that move two layers together. The puzzle strip switches between the memory game and the matching solver. It carries over the puzzle type only.

## Party

Open `/?mode=party` to play six pattern challenges in one to six turns. Swipe the outer rows and columns to twist, drag from the center to orbit, or use the move buttons. Tap the target for a six-face comparison. On a solved physical cube, follow the separate step-by-step or automatic demonstration to make the same pattern. This keeps your attempt intact.

- **Patterns** supports solo play or a relay for two to four players. Pass after each move. An invite preserves the theme, goal, team size and moves. A win generates a fresh challenge for the next group.
- **Mystery duo** at `/?mode=blind` pairs a clue giver with a player who turns the chosen sticker into the gold frame. Swap roles each round. After four rounds, save your constellation as a PNG.
- **Lantern festival** at `/?mode=lantern` lets two to twelve players take turns choosing a color and matching a pattern in one to three moves. Pass after each lantern. Save the finished scene with all twelve lanterns as a PNG.

Pass the device or send the newest code for that game. Codes and links are snapshots. Old codes reopen earlier positions and separate attempts never merge. Local development links work only on the same machine. A public link requires a separately deployed copy of the app. There is no live room or account service.

Settings offer visual, combined and standard move notation. The palette selects a theme for the learning scene. Patterns has its own theme selector. See [玩法、协作与主题设计](docs/PLAY.md).

## Sharing

On a lesson, Share opens a replay link such as `/?lesson=2` or `/?mode=daily&day=2026-12-31`. A daily link keeps the original date across time zones. The 3×3 solver shares facelets via `#state=`. Other solvers link to the puzzle page.

The browser creates a 1080×1920 story or 1080×1080 square PNG. The system share sheet can send files to compatible apps. Download and caption copy are available without native sharing. On public HTTPS hosts, cards for URLs up to 384 characters include a QR code. WhatsApp, Facebook, Telegram, LINE and X also have link composers. No account, social SDK or automatic posting is required. See [SolveJoy 品牌与分享](docs/BRAND.md).

## Features

- Editable 3x3 cube net with color-count and reachability validation.
- Random scramble for a guaranteed legal cube state.
- Flat-net image import with automatic sticker classification.
- Paint and Picker modes for correcting individual stickers.
- 3D cube preview with draggable view and solution playback.
- Fast solve plus best-effort tight solve.
- Step-by-step controls with autoplay speed options.
- Shareable URL hash for the current cube state.
- Mobile-focused layout for Set Cube, Solve Coach, and Guide.

## Run Locally

```sh
npm install
npm run dev
```

Local development URL:

```text
http://localhost:5173/
```

Other commands:

```sh
npm test       # run Vitest
npm run lint   # run ESLint
npm run build  # type-check and build production assets
```

## Project Structure

```text
src/
  App.tsx            Navigation, solver and progress state
  Hub.tsx            Puzzle switcher, game tabs and interactive examples
  TrailGame.tsx      Six puzzle memory rounds and stamps
  journey.ts         Puzzle order, scrambles and routes
  PartyBoard.tsx     Pattern challenges and move-by-move relays
  BlindGame.tsx      Sticker clues and constellation reveal
  LanternGame.tsx    Team turns and lantern artwork
  CourseBoard.tsx    Full solve, physical practice and quizzes
  beginner.ts        Layer-by-layer planner and cumulative goals
  course.ts          Course position, progress storage and target lookup
  CourseExample.tsx  Worked cases and independent step playback
  LessonBoard.tsx    Practice, coaching, physical setup and trail
  lessons.ts         Legal lesson setups and daily puzzles
  PlayCube.tsx       Projected 3D cube, layer animation and gestures
  SolveDesk.tsx      Camera, image, manual turn and paint controls
  CubeNet.tsx        SVG unfolded cube net
  Cube3D.tsx         Three.js cube preview and move animation
  cube.ts            Cube state, layout, validation, orientation helpers
  cubies.ts          3D cubie and sticker placement data
  moves.ts           Move parsing and face-highlight helpers
  parser.ts          Image buffer to cube-state parser
  render.ts          Deterministic cube-net renderer for tests
  share.ts           URL hash encode/decode helpers
  solver.ts          Main-thread solver API and worker proxy
  solver-core.ts     cubejs wrapper for fast and tight solving
  solver.worker.ts   Web Worker solver runtime
  *.test.ts(x)       Unit and UI tests
patches/
  cubejs+1.3.2.patch Vite compatibility patch for cubejs
```

## Technical Notes

- **Solver:** the 3x3 uses `cubejs`, a JavaScript implementation of Kociemba's two-phase algorithm. The trail loads a `cubing` TwistyPlayer for the selected puzzle.
- **Worker:** solving runs in a Web Worker so the UI stays responsive during tighter searches.
- **Validation:** the app checks color counts, center uniqueness, and whether a state is reachable on a real 3x3 cube.
- **Image parsing:** flat-net images are cropped, sampled, calibrated from center stickers, and classified into cube face colors.
- **Rendering:** the main 3x3 uses Three.js math and an SVG projection, so the lesson does not require WebGL. See [the design notes](docs/DESIGN.md) for interaction details and artwork provenance.

## Current Limitations

- Six-face scanning depends on lighting and orientation. Check each scanned color on the unfolded net before solving.
- Tight solve is best-effort within a time budget. It often improves the first solution but is not a formal optimal-solver guarantee.
- The 4×4 and 5×5 solvers need a known move history. A scan alone cannot generate a solution for an arbitrary scramble.

## Roadmap

- Better low-confidence sticker review after image import.
- Further reduce the size of the lazy-loaded 3D views.
- Future solver upgrades for faster near-20-move solutions.

## Tech Stack

Vite, React 19, TypeScript, Vitest, ESLint, cubejs, cubing, Three.js, react-three-fiber, drei.

## License

MIT. See [LICENSE](LICENSE).
