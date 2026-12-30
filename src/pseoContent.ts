import type { Language } from './i18n'
import { EXTRA_LOCALES, LOCALE_UPGRADES } from './locales'
import type {
  PseoCta,
  PseoLocalePack,
  PseoPageContent,
  PseoPageKey,
  PseoScene,
  PseoStep,
  PseoVisualKind,
  PuzzleCategoryCard,
} from './locales/types'

export type {
  PseoCta,
  PseoPageContent,
  PseoPageKey,
  PseoScene,
  PseoStep,
  PseoVisualKind,
  PuzzleCategoryCard,
}

const EN_CATEGORIES: readonly PuzzleCategoryCard[] = [
  {
    id: '333',
    title: "3×3 Rubik's Cube Solver",
    badge: 'Classic · Kociemba',
    spec: '54 stickers · ~20 moves',
    body: 'Scan all 6 faces with your camera, paint stickers in 3D, or upload a flat net. Solves any physically reachable 3×3 state in your browser with fast and tightest modes.',
    solverLabel: 'Open 3×3 Solver',
    guideLabel: '7-Step Guide',
    solverHref: '/?mode=solve',
    guideHref: '/?mode=guide',
    scene: 'sky',
  },
  {
    id: '222',
    title: "2×2 Rubik's Cube Solver",
    badge: 'Pocket Cube · Full Solver',
    spec: '8 corners · 24 stickers',
    body: 'A corner-only cube with no fixed centers or edges. Capture 6 faces via camera, test random legal scrambles, and watch verified corner-twist solutions step by step.',
    solverLabel: 'Open 2×2 Solver',
    guideLabel: '2×2 Guide',
    solverHref: '/2x2x2-solver',
    guideHref: '/how-to-solve-a-2x2-rubiks-cube',
    scene: 'plush',
  },
  {
    id: '444',
    title: "4×4 Rubik's Cube Solver",
    badge: "Rubik's Revenge · Wide Moves",
    spec: '96 stickers · Uw / Rw layers',
    body: 'Practice legal 4×4 scrambles with interactive 3D playback, wide two-layer notation, camera color capture, and verified reverse routes alongside our 4×4 reduction & parity guide.',
    solverLabel: 'Open 4×4 Solver',
    guideLabel: '4×4 Parity Guide',
    solverHref: '/4x4x4-solver',
    guideHref: '/how-to-solve-a-4x4-rubiks-cube',
    scene: 'ocean',
  },
  {
    id: '555',
    title: "5×5 Rubik's Cube Solver",
    badge: "Professor's Cube · Practice",
    spec: '150 stickers · Fixed centers',
    body: 'Master large-cube inner and outer wide turns on a full 5×5 3D model. Generate legal scrambles, scan or paste 150-sticker states, and step patiently through verified routes.',
    solverLabel: 'Open 5×5 Solver',
    guideLabel: '5×5 Guide',
    solverHref: '/5x5x5-solver',
    guideHref: '/?mode=guide&cube=555',
    scene: 'lunar',
  },
  {
    id: 'pyraminx',
    title: 'Pyraminx Tetrahedron Solver',
    badge: 'WCA Tetrahedron · 120°',
    spec: '4 faces · Main + tip moves',
    body: 'Solve legal Pyraminx scrambles with a client-side solver built for 120° corner turns and lowercase tip notation (u, r, l, b), paired with an interactive tetrahedron preview.',
    solverLabel: 'Open Pyraminx',
    guideLabel: 'Pyraminx Guide',
    solverHref: '/pyraminx-solver',
    guideHref: '/?mode=guide&cube=pyraminx',
    scene: 'cosmos',
  },
  {
    id: 'skewb',
    title: 'Skewb Corner-Axis Solver',
    badge: 'Corner-Axis WCA · 120°',
    spec: '6 faces · Deep corner cuts',
    body: 'Generate legal Skewb scrambles and follow verified client-side solutions around the four deep corner axes (U, R, L, B) with interactive 3D playback.',
    solverLabel: 'Open Skewb',
    guideLabel: 'Skewb Guide',
    solverHref: '/skewb-solver',
    guideHref: '/?mode=guide&cube=skewb',
    scene: 'sky',
  },
]

const ZH_CATEGORIES: readonly PuzzleCategoryCard[] = [
  {
    id: '333',
    title: '三阶魔方在线求解器（3×3）',
    badge: '经典三阶 · Kociemba',
    spec: '54 格 · 约 20 步复原',
    body: '支持相机拍六面、3D 手动涂色和十字展开图导入，自动校验物理可达性并在浏览器本地生成快速/更短解法，配 3D 逐帧动画跟转。',
    solverLabel: '打开 3×3 求解器',
    guideLabel: '七步教程',
    solverHref: '/?mode=solve',
    guideHref: '/?mode=guide',
    scene: 'sky',
  },
  {
    id: '222',
    title: '二阶魔方在线求解器（2×2）',
    badge: '迷你二阶 · 完整求解',
    spec: '8 个角块 · 24 格',
    body: '只有角块、没有固定中心的二阶魔方。支持 2×2 相机扫描与扭转校验、合法随机打乱与浏览器端验证复原。',
    solverLabel: '打开 2×2 求解器',
    guideLabel: '二阶教程',
    solverHref: '/2x2x2-solver',
    guideHref: '/how-to-solve-a-2x2-rubiks-cube',
    scene: 'plush',
  },
  {
    id: '444',
    title: '四阶魔方在线求解器（4×4）',
    badge: '高阶双层 · Uw/Rw 宽转',
    spec: '96 格 · 降阶与特殊情况',
    body: '支持四阶合法打乱、双层宽转记号、拍照录入与已验证的反向回放练习，配套四阶降阶法及 OLL/PLL 特殊情况指南。',
    solverLabel: '打开 4×4 求解器',
    guideLabel: '四阶教程',
    solverHref: '/4x4x4-solver',
    guideHref: '/how-to-solve-a-4x4-rubiks-cube',
    scene: 'ocean',
  },
  {
    id: '555',
    title: '五阶魔方在线求解器（5×5）',
    badge: '教授五阶 · 练习模式',
    spec: '150 格 · 固定中心',
    body: '在 3D 五阶模型上练习外层与宽层转动，支持随机合法打乱、拍照检查或粘贴 150 字符状态并逐步回放复原路线。',
    solverLabel: '打开 5×5 求解器',
    guideLabel: '五阶教程',
    solverHref: '/5x5x5-solver',
    guideHref: '/?mode=guide&cube=555',
    scene: 'lunar',
  },
  {
    id: 'pyraminx',
    title: '金字塔魔方在线求解器（Pyraminx）',
    badge: 'WCA 四面体 · 120° 转动',
    spec: '4 面 · 主转与小尖',
    body: '专为四面体结构打造，区分大写主转与小写小尖记号（u, r, l, b），支持本地求解与 3D 逐步演示。',
    solverLabel: '打开金字塔求解器',
    guideLabel: '金字塔教程',
    solverHref: '/pyraminx-solver',
    guideHref: '/?mode=guide&cube=pyraminx',
    scene: 'cosmos',
  },
  {
    id: 'skewb',
    title: '斜转魔方在线求解器（Skewb）',
    badge: 'WCA 角轴 · 120° 转动',
    spec: '6 面 · 斜切角轴',
    body: '围绕四个深角轴（U, R, L, B）旋转半颗魔方，浏览器本地生成已验证的复原序列并配 3D 播放。',
    solverLabel: '打开斜转求解器',
    guideLabel: '斜转教程',
    solverHref: '/skewb-solver',
    guideHref: '/?mode=guide&cube=skewb',
    scene: 'sky',
  },
]

const EN_PAGES: Record<PseoPageKey, PseoPageContent> = {
  learn: {
    summaryLabel: 'About SolveJoy Online Rubik’s Cube Solver',
    summary:
      'Staring at a scrambled Rubik’s Cube and not sure which face to turn first? SolveJoy is a free browser-based 3D Rubik’s Cube solver and interactive trainer—no app download or account required. Scan your physical 3×3 or 2×2 cube with your camera, paint stickers directly in 3D, or follow six short warm-up lessons and a seven-stage beginner method one animated turn at a time.',
    cta: {
      title: 'Need to solve a real scrambled cube right now?',
      subtitle: 'Open the 3×3 Online Solver · Camera scan, 3D painter & ~20-move Kociemba route',
      href: '/?mode=solve',
      puzzle: '333',
    },
    sectionHeading: 'How SolveJoy works',
    steps: [
      {
        tag: 'Scan or enter',
        title: 'Capture all six faces or paint colors in seconds',
        body: 'Start from your real cube using the guided 6-face camera scanner, tap stickers directly on the 3D cube, or upload a flat cross-shaped net.',
        points: [
          'Keep the white center on top and green center facing you so every edge stays aligned.',
          'Tap any misread sticker in Paint mode before solving—every edit updates counts live.',
          'All image processing runs 100% locally in your browser; raw photos are never uploaded.',
        ],
        visual: 'scan',
        scene: 'sky',
      },
      {
        tag: 'Instant validation',
        title: 'Catch impossible sticker layouts before you twist',
        body: 'Before running Kociemba’s two-phase solver, SolveJoy verifies color counts, unique centers, corner twist parity, and edge flip parity.',
        points: [
          'Every color must appear exactly 9 times across the 54 stickers.',
          'If a single corner was physically twisted, the validator flags it immediately instead of hanging.',
          'Need a guaranteed legal scramble to practice? Tap Scramble for a fresh valid state.',
        ],
        visual: 'validate',
        scene: 'ocean',
      },
      {
        tag: '3D step playback',
        title: 'Follow one animated turn at a time—no memorization needed',
        body: 'Watch each move rotate in 3D with directional arrows, switch between visual arrows and standard notation (U, R, F), and pace playback at slow, normal, or fast speed.',
        points: [
          'Use Next, Previous, or arrow keys to match every turn on your physical cube.',
          'Switch to Tightest mode when you want a shorter Kociemba solution.',
          'Share your exact cube state or daily challenge with a link or downloadable card.',
        ],
        visual: 'playback',
        scene: 'cosmos',
      },
    ],
  },
  '333': {
    summaryLabel: '3×3 Online Rubik’s Cube Solver Overview',
    summary:
      'SolveJoy’s free online 3×3 Rubik’s Cube solver runs Kociemba’s two-phase algorithm locally in a Web Worker—no install, no login, and no photo uploads. Enter your scrambled 3×3 via 6-face camera scan, 3D sticker paint, or flat-net image import, validate physical reachability automatically, and follow clear 3D animated turns until all six faces match.',
    cta: {
      title: 'Want to learn how to solve a 3×3 without a solver?',
      subtitle: 'Try the 7-Stage Beginner Course · White cross to final yellow corners in 3D',
      href: '/?mode=course',
      puzzle: '333',
    },
    sectionHeading: 'How to solve your 3×3 Rubik’s Cube online in 3 steps',
    steps: [
      {
        tag: 'Input your 3×3',
        title: 'Scan all 6 faces, paint in 3D, or import a flat cube net',
        body: 'One photo cannot see the back and bottom of a real cube. Choose Scan 6 faces for guided camera capture, or paint stickers directly on the interactive 3D model.',
        points: [
          'Hold white on top (U) and green in front (F) as the scanner guides each face.',
          'Use Flat view in Paint mode when you want to verify all 54 stickers at once.',
          'Have a cross-shaped net screenshot? Choose Import net to auto-crop and classify colors.',
        ],
        visual: 'scan',
        scene: 'sky',
      },
      {
        tag: 'Verify reachability',
        title: 'Check color balance and real-cube orientation before solving',
        body: 'Even with 9 stickers per color, a rotated face or flipped sticker can create an unsolvable state. SolveJoy checks full 3×3 reachability before running the solver.',
        points: [
          'Confirm all 6 centers have distinct colors and each color reads 9/9.',
          'Check top and bottom row orientation—the front edge of U and D touches the green face.',
          'Fix any mismatched tile in one tap with Paint or Undo without restarting.',
        ],
        visual: 'validate',
        scene: 'ocean',
      },
      {
        tag: 'Follow 3D solution',
        title: 'Step through your Kociemba solution with arrows or notation',
        body: 'Tap Auto solve for an instant solution (typically around 20 moves), then follow the highlighted face and curved arrow one turn at a time.',
        points: [
          'Use Next / Previous, spacebar autoplay, or drag the 3D cube to inspect any angle.',
          'Switch notation between Visual arrows, Dual, or Standard (U, R, F, D, L, B) in Settings.',
          'Copy a shareable cube link to resume on another device or share the scramble.',
        ],
        visual: 'playback',
        scene: 'cosmos',
      },
    ],
  },
  '222': {
    summaryLabel: '2×2 Online Rubik’s Cube Solver Overview',
    summary:
      'The 2×2 Pocket Cube is an 8-corner puzzle with 24 stickers and no fixed centers or edge pieces. SolveJoy’s free online 2×2 Rubik’s Cube solver validates corner uniqueness and twist parity locally, computes a verified browser solution for any legal 2×2 state, and replays every turn on an interactive 3D mini cube.',
    cta: {
      title: 'Learn the beginner 2×2 corner method step by step',
      subtitle: 'Read How to Solve a 2×2 Rubik’s Cube · First layer, OLL corners & PBL tips',
      href: '/how-to-solve-a-2x2-rubiks-cube',
      puzzle: '222',
    },
    sectionHeading: 'How to solve a 2×2 Rubik’s Cube online',
    steps: [
      {
        tag: 'Corner-only setup',
        title: 'Scramble legally, turn manually, or scan all 6 faces of your 2×2',
        body: 'Because a 2×2 has no fixed center stickers, keep a consistent holding orientation while capturing all six 2×2 faces or testing moves manually.',
        points: [
          'Tap Random 2×2 scramble to practice on a guaranteed legal WCA-style scramble.',
          'Use Photo Solve to capture each 2×2 face in U, R, F, D, L, B order.',
          'Use Manual Solve (U, R, F, D, L, B) to recreate a known 2×2 position turn by turn.',
        ],
        visual: 'corners-2x2',
        scene: 'plush',
      },
      {
        tag: 'Parity protection',
        title: 'Automatic corner uniqueness and twist-parity verification',
        body: 'A real 2×2 cube can never have a single corner twisted on its own. SolveJoy checks all eight corners and their mod-3 orientation sum before solving.',
        points: [
          'Detects duplicate or impossible 3-color corner combinations immediately.',
          'Rejects invalid corner twist parity so the solver never hangs on a misread scan.',
          'Verifies every generated move sequence reaches the solved 2×2 state.',
        ],
        visual: 'validate',
        scene: 'sky',
      },
      {
        tag: 'Short 3D playback',
        title: 'Watch concise 2×2 moves unfold on the 3D mini cube',
        body: '2×2 solutions are short—usually 7 to 11 moves—making it easy to connect each face turn directly to how the eight corners permute and twist.',
        points: [
          'Step forward or backward one move at a time, or press Play for timed playback.',
          'Drag the 3D mini cube to track hidden back and bottom corners clearly.',
          'Ready to practice memory? Switch to the 2×2 interactive trail from the top strip.',
        ],
        visual: 'playback',
        scene: 'ocean',
      },
    ],
  },
  '444': {
    summaryLabel: '4×4 Online Rubik’s Cube Solver Overview',
    summary:
      'The 4×4 Rubik’s Revenge introduces 96 stickers, movable 2×2 centers, paired edges, wide two-layer turns (Uw, Rw, Fw), and even-cube parity cases. SolveJoy’s free online 4×4 practice solver lets you generate legal WCA scrambles, apply single and wide moves, capture faces with your camera, and step through verified 3D reverse routes in your browser.',
    cta: {
      title: 'Stuck on 4×4 OLL or PLL parity?',
      subtitle: 'Read How to Solve a 4×4 Rubik’s Cube · Centers, edge pairing & parity fixes',
      href: '/how-to-solve-a-4x4-rubiks-cube',
      puzzle: '444',
    },
    sectionHeading: 'How to practice and solve 4×4 wide moves online',
    steps: [
      {
        tag: 'Wide-move notation',
        title: 'Master outer layers (U, R, F) and two-layer wide turns (Uw, Rw, Fw)',
        body: 'Unlike a 3×3, a 4×4 uses wide moves that turn two layers together to build centers and pair edges without scrambling solved blocks.',
        points: [
          'Generate a legal 4×4 scramble or turn outer and wide layers in Manual Solve.',
          'Watch both the 3D 4×4 preview and the 96-sticker unfolded net update in sync.',
          'Use Photo Solve to inspect your physical 4×4 colors face by face.',
        ],
        visual: 'wide-4x4',
        scene: 'ocean',
      },
      {
        tag: 'Honest solve scope',
        title: 'Verified reverse playback for generated scrambles and manual history',
        body: 'Full arbitrary 4×4 solving requires multi-stage reduction and parity search. SolveJoy states its scope clearly and verifies every tracked route step by step.',
        points: [
          'Generated scrambles and tracked manual move histories solve and verify locally.',
          'Every step in the solution route is checked against the 4×4 state engine.',
          'Combine 4×4 playback with our 4×4 reduction guide to learn centers, edges, and parity.',
        ],
        visual: 'validate',
        scene: 'sky',
      },
      {
        tag: 'Visual route review',
        title: 'Step through wide turns and inspect all six 4×4 faces',
        body: 'Pause on any wide move, step backward to see how edge pairs split and reunite, and inspect all 96 stickers at once.',
        points: [
          'Use Next, Previous, or Play to pace longer 4×4 sequences comfortably.',
          'Drag the 3D 4×4 cube to inspect opposite centers and color-scheme alignment.',
          'Switch to the 4×4 Guide or 4×4 Trail anytime to drill two-layer recognition.',
        ],
        visual: 'playback',
        scene: 'lunar',
      },
    ],
  },
  '555': {
    summaryLabel: '5×5 Online Rubik’s Cube Solver Overview',
    summary:
      'The 5×5 Professor’s Cube features 150 stickers, fixed center anchors, 3×3 center blocks, and triple edge groups. SolveJoy’s free online 5×5 practice solver provides legal WCA scrambles, single and wide turns (Uw, Rw, Fw), camera capture, 150-character state import, and verified 3D step-by-step playback.',
    cta: {
      title: 'Want a quick visual walkthrough of 5×5 wide turns?',
      subtitle: 'Open the 5×5 Interactive Guide · Practice two-layer turns before tackling full scrambles',
      href: '/?mode=guide&cube=555',
      puzzle: '555',
    },
    sectionHeading: 'How to use the 5×5 Professor’s Cube online practice solver',
    steps: [
      {
        tag: '150-sticker control',
        title: 'Scramble legally, turn wide layers, or load a 150-sticker state',
        body: 'Because a 5×5 has odd layers, its 6 center stickers stay fixed like a 3×3—giving you clear color anchors while practicing big-cube wide moves.',
        points: [
          'Tap Random 5×5 scramble for a legal WCA-length 5×5 practice sequence.',
          'Use Manual Solve to practice outer turns and wide moves (Uw, Rw, Fw, Dw, Lw, Bw).',
          'Paste a 150-character state string or use Photo Solve to inspect your physical 5×5.',
        ],
        visual: 'big-5x5',
        scene: 'lunar',
      },
      {
        tag: 'Known-history verify',
        title: 'Transparent known-history solver with full move verification',
        body: 'SolveJoy verifies generated scrambles and manual move histories into a guaranteed solved 5×5 route without overclaiming arbitrary 5×5 camera solving.',
        points: [
          'Tracks every manual outer and wide move cleanly in your session history.',
          'Confirms the final state returns to all 6 solid 5×5 faces on completion.',
          'Inspect all 150 stickers on the flat net alongside the 3D 5×5 cube.',
        ],
        visual: 'validate',
        scene: 'sky',
      },
      {
        tag: 'Paced big-cube playback',
        title: 'Review longer 5×5 sequences one controlled move at a time',
        body: 'Long big-cube algorithms are easier to follow when you can pause, reverse one turn, and orbit the 3D model without losing your place.',
        points: [
          'Click any move in the route list to jump directly to that step.',
          'Watch wide moves distinguish cleanly from single outer-layer turns.',
          'Try the 5×5 memory trail in the top strip to drill 2-move wide reversals.',
        ],
        visual: 'playback',
        scene: 'ocean',
      },
    ],
  },
  pyraminx: {
    summaryLabel: 'Pyraminx Online Solver Overview',
    summary:
      'Pyraminx is a four-faced WCA tetrahedron puzzle where every turn rotates 120° around a vertex instead of 90° around a cube face. SolveJoy’s free online Pyraminx solver generates legal scrambles, supports both uppercase main turns (U, R, L, B) and lowercase tip turns (u, r, l, b), and plays back verified client-side 3D solutions.',
    cta: {
      title: 'New to 120° vertex turns and lowercase tip notation?',
      subtitle: 'Open the Pyraminx Interactive Guide · See tip vs. main turns in 3D',
      href: '/?mode=guide&cube=pyraminx',
      puzzle: 'pyraminx',
    },
    sectionHeading: 'How to solve a Pyraminx online in 3 steps',
    steps: [
      {
        tag: '120° & tips',
        title: 'Distinguish uppercase main layers from lowercase tip twists',
        body: 'On a Pyraminx, uppercase letters (U, R, L, B) rotate a full vertex layer by 120°, while lowercase letters (u, r, l, b) twist only the tiny outer tip.',
        points: [
          'Generate a legal WCA Pyraminx scramble in one click.',
          'Use Manual Solve to test both clockwise and prime (counter-clockwise) 120° turns.',
          'Align tips first on a real Pyraminx—each tip rotates independently of the centers.',
        ],
        visual: 'pyraminx-tips',
        scene: 'cosmos',
      },
      {
        tag: 'Client-side solver',
        title: 'Instant browser Pyraminx solver with local verification',
        body: 'Tap AI Solve to compute a verified Pyraminx solution directly in your browser using client-side search—no server wait or app download.',
        points: [
          'Every generated Pyraminx route is verified back to the solved tetrahedron.',
          'Typical solutions finish in under 11 moves, including tip adjustments.',
          'No 180° double moves exist on a Pyraminx—every non-zero turn is 120° or 120° prime.',
        ],
        visual: 'validate',
        scene: 'sky',
      },
      {
        tag: '3D tetrahedron playback',
        title: 'Follow animated 3D vertex turns one move at a time',
        body: 'Watch the 3D Twisty tetrahedron rotate through every step so you can mirror each vertex twist cleanly on your physical Pyraminx.',
        points: [
          'Step forward, step back, or press Play for continuous playback.',
          'Keep one face oriented toward you while watching which vertex turns.',
          'Challenge yourself on the Pyraminx memory trail right from the top strip.',
        ],
        visual: 'playback',
        scene: 'plush',
      },
    ],
  },
  skewb: {
    summaryLabel: 'Skewb Online Solver Overview',
    summary:
      'Skewb is a deep-cut WCA cube puzzle that looks like a 6-faced cube at rest, yet pivots an entire half of the puzzle 120° around its corners. SolveJoy’s free online Skewb solver creates legal scrambles, accepts U, R, L, B corner-axis moves, and verifies every client-side solution with live 3D playback.',
    cta: {
      title: 'Want to see how a deep Skewb corner-axis cut moves?',
      subtitle: 'Open the Skewb Interactive Guide · Watch 120° corner pivots in 3D',
      href: '/?mode=guide&cube=skewb',
      puzzle: 'skewb',
    },
    sectionHeading: 'How to solve a Skewb online in 3 steps',
    steps: [
      {
        tag: 'Corner-axis cuts',
        title: 'Understand how Skewb pivots half the puzzle by 120°',
        body: 'Instead of turning flat faces like a 3×3, each Skewb move (U, R, L, B) rotates four corners and three centers around a diagonal corner axis.',
        points: [
          'Click Random Skewb scramble to create a legal WCA Skewb position.',
          'Use Manual Solve buttons (U, R, L, B and their inverses) to feel the diagonal cut.',
          'Because cuts are 3-fold symmetric, Skewb has clockwise and prime turns—never 180° moves.',
        ],
        visual: 'skewb-axis',
        scene: 'sky',
      },
      {
        tag: 'Verified solver',
        title: 'Compute a short client-side Skewb solution in seconds',
        body: 'Tap AI Solve to run the browser Skewb solver and verify the returned move sequence against the puzzle model before playback begins.',
        points: [
          'Every Skewb position can be solved in at most 11 moves (God’s Number for Skewb).',
          'Runs 100% client-side with zero downloads or sign-up.',
          'Check the notation legend below anytime if you forget which corner each letter names.',
        ],
        visual: 'validate',
        scene: 'ocean',
      },
      {
        tag: '3D Skewb playback',
        title: 'Watch each diagonal twist animate clearly in 3D',
        body: 'Skewb turns are far easier to copy from a 3D animation than from plain text. Step through the solution move by move and rotate the camera freely.',
        points: [
          'Use Next, Previous, or Play to match each 120° pivot on your physical Skewb.',
          'Orbit the 3D Skewb between steps to verify bottom and back center diamonds.',
          'Switch to the Skewb trail from the top bar to practice undoing 1–3 Skewb turns.',
        ],
        visual: 'playback',
        scene: 'cosmos',
      },
    ],
  },
  course: {
    summaryLabel: '7-Stage 3×3 Beginner Course Overview',
    summary:
      'Want to solve a 3×3 Rubik’s Cube on your own without relying on a solver every time? SolveJoy’s free 7-stage interactive course guides you from one continuous scramble through seven clear layer-by-layer milestones—white cross, white corners, middle layer, yellow cross, yellow edges, yellow corner placement, and final corner twists—with worked examples, mini quizzes, and physical-cube sync.',
    cta: {
      title: 'Holding a cube that is already scrambled?',
      subtitle: 'Open the 3×3 Online Solver · Scan 6 faces or jump straight into a solution',
      href: '/?mode=solve',
      puzzle: '333',
    },
    sectionHeading: 'How the 7-stage layer-by-layer method builds mastery',
    steps: [
      {
        tag: 'Stages 1–3',
        title: 'Build the white cross, white corners, and middle-layer edges',
        body: 'Start with white on top and green in front. Every milestone checks the actual cube state, so you learn why pieces fit instead of blindly memorizing long strings.',
        points: [
          'Stage 1 forms a daisy under yellow, then flips aligned white edges up to the white cross.',
          'Stage 2 inserts all four white corners with matching side colors.',
          'Stage 3 slots the four middle-layer edges cleanly into place.',
        ],
        visual: 'seven-stages',
        scene: 'sky',
      },
      {
        tag: 'Stages 4–7',
        title: 'Finish the yellow layer step by step—cross, edges, then corners',
        body: 'Turn the final layer into four bite-sized goals. Short recognition questions and 3 playable worked examples per stage show every case clearly.',
        points: [
          'Stages 4 & 5 build the yellow cross and match its four side colors to the centers.',
          'Stage 6 cycles yellow corners into their home positions by their three colors.',
          'Stage 7 twists each remaining corner at bottom-front-right and aligns the final face.',
        ],
        visual: 'playback',
        scene: 'ocean',
      },
      {
        tag: 'Guided or solo',
        title: 'Switch seamlessly between Guided hints, Solo mode, and a real cube',
        body: 'Follow guided arrows on your first full run, then test yourself in Solo mode with a fresh shuffle—or follow along on a physical 3×3 cube in your hands.',
        points: [
          'Watching demonstrations or worked examples never overwrites your saved progress.',
          'Stuck mid-solo run? Switch back to Guided mode from your exact current cube state.',
          'Progress saves locally in your browser so you can continue anytime.',
        ],
        visual: 'scan',
        scene: 'plush',
      },
    ],
  },
  guide: {
    summaryLabel: 'Interactive 3D Cube Guide Overview',
    summary:
      'Learn how to solve a Rubik’s Cube visually—not from static arrow diagrams. SolveJoy’s interactive 3D guide walks through all seven 3×3 beginner stages plus short hands-on examples for 2×2, 4×4, 5×5, Pyraminx, and Skewb. Replay any move, toggle plain-language or standard notation, and test the exact setup on a real cube.',
    cta: {
      title: 'Ready to practice the full 7 stages on one cube?',
      subtitle: 'Start the 7-Stage Beginner Course · Interactive checkpoints & real-cube mode',
      href: '/?mode=course',
      puzzle: '333',
    },
    sectionHeading: 'How to get the most out of this 3D guide',
    steps: [
      {
        tag: 'Watch & replay',
        title: 'Pause, reverse, and inspect every move from any angle',
        body: 'Static tutorials hide what happens on the back of the cube. Here, every stage animates on a real 3D model you can drag, pause, and replay endlessly.',
        points: [
          'Step forward with Next or step back with Prev to isolate a single trigger.',
          'Toggle Hint inside any stage to read the piece-recognition rule in plain language.',
          'Previewing stages in Guide never modifies your saved 7-stage course run.',
        ],
        visual: 'seven-stages',
        scene: 'sky',
      },
      {
        tag: 'All 6 puzzles',
        title: 'Switch between 3×3, 2×2, 4×4, 5×5, Pyraminx, and Skewb guides',
        body: 'Use the puzzle selector at the top of the guide to compare corner-only 2×2 turns, wide 4×4/5×5 moves, Pyraminx tips, and Skewb corner axes.',
        points: [
          'Each puzzle uses its true geometric 3D model and official WCA move notation.',
          'Jump directly from any puzzle’s guide into its matching interactive solver.',
          'Or test your eye in the Six Puzzle Trail by reversing 1–3 moves from memory.',
        ],
        visual: 'wide-4x4',
        scene: 'ocean',
      },
      {
        tag: 'Real-cube practice',
        title: 'Copy the exact setup on a physical cube and solve along',
        body: 'Tap Set up the example to turn a solved real 3×3 into the exact starting position shown on screen, then follow the guided turns in your hands.',
        points: [
          'Keep white on top and green in front throughout every stage.',
          'Switch notation between Visual arrows, Dual, and Standard (U, R, F) in Settings.',
          'Already scrambled? Open the 3×3 Solver to scan all 6 faces instead.',
        ],
        visual: 'playback',
        scene: 'cosmos',
      },
    ],
  },
  daily: {
    summaryLabel: 'Daily 3×3 Rubik’s Cube Challenge Overview',
    summary:
      'Build cube intuition in two minutes a day. SolveJoy’s Daily 3×3 Challenge gives every player the same five-turn calendar scramble—using only the visible top, right, and front faces—so you can practice reading pieces and reversing turns in 3D without memorizing formulas.',
    cta: {
      title: 'Want to learn the full 7-stage solve next?',
      subtitle: 'Start the 7-Stage Beginner Course · Go from 5-turn warm-ups to all 6 faces',
      href: '/?mode=course',
      puzzle: '333',
    },
    sectionHeading: 'How the daily 3×3 puzzle works',
    steps: [
      {
        tag: 'One puzzle a day',
        title: 'A deterministic 5-turn scramble tied to the calendar date',
        body: 'Every day unlocks a fresh legal 5-move scramble across R, U, and F. Open it anytime before local midnight or replay past days from a shared link.',
        points: [
          'Only visible faces (R, U, F) are used, so every displaced sticker is easy to spot.',
          'Shared daily links carry the exact date across time zones so friends play the same cube.',
          'No login or streak pressure—just quick, repeatable spatial practice.',
        ],
        visual: 'daily-streak',
        scene: 'sky',
      },
      {
        tag: 'Swipe or tap',
        title: 'Undo the scramble by swiping layers or tapping move tiles',
        body: 'Swipe any outer sticker along its track, use the directional buttons, or press U, R, F (with Shift for prime) on your keyboard.',
        points: [
          'Drag the center of the cube to orbit and check side alignment before turning.',
          'Use Undo if a move pulls a solved block out of place.',
          'Copy the setup onto a physical 3×3 to train finger tricks alongside the 3D view.',
        ],
        visual: 'playback',
        scene: 'plush',
      },
      {
        tag: 'Share the challenge',
        title: 'Send your exact daily puzzle link or poster card to friends',
        body: 'Once you finish—or if you want to race a friend—tap Share to export a 9:16 story or 1:1 square card with a direct replay link.',
        points: [
          'Friends start from the clean scramble without inheriting your solution or stars.',
          'Works completely offline after load with zero account tracking.',
          'Ready for longer scrambles? Jump straight into the 3×3 Solver or 7-Stage Course.',
        ],
        visual: 'coop-relay',
        scene: 'cosmos',
      },
    ],
  },
  trail: {
    summaryLabel: 'Six Twisty Puzzle Trail Overview',
    summary:
      'Curious how 2×2, 3×3, Pyraminx, Skewb, 4×4, and 5×5 move differently? The Six Puzzle Trail turns move recognition into a quick memory game: watch 1 to 3 animated turns on the real 3D model, then pick the reverse moves in reverse order to collect all six puzzle stamps.',
    cta: {
      title: 'Want to solve a full scramble on any of these six puzzles?',
      subtitle: 'Open the Multi-Puzzle Solvers · 2×2, 3×3, 4×4, 5×5, Pyraminx & Skewb',
      href: '/?mode=solve',
      puzzle: '333',
    },
    sectionHeading: 'How the six-puzzle memory trail builds spatial intuition',
    steps: [
      {
        tag: 'Watch the turns',
        title: 'Observe 1 to 3 animated moves on each puzzle’s real geometry',
        body: 'Each round animates a short legal sequence—from corner-only 2×2 turns to 120° Pyraminx tips and two-layer 4×4/5×5 wide moves.',
        points: [
          'Tap Replay scramble anytime if you missed the order of turns.',
          'Notice how wide turns (Rw, Uw) carry two layers together on 4×4 and 5×5.',
          'Switch puzzles in any order; earned stamps stay saved on your device.',
        ],
        visual: 'memory-trail',
        scene: 'ocean',
      },
      {
        tag: 'Reverse in order',
        title: 'Undo from the last move back to the first',
        body: 'Reversing a cube sequence is the core building block of triggers and commutators. Undo the last move first, flipping clockwise to counter-clockwise.',
        points: [
          'A wrong pick keeps the same step active so you can compare directions safely.',
          'Clean visual arrows pair with official WCA notation so you absorb both together.',
          'Complete all six puzzles to fill your collection stamps.',
        ],
        visual: 'playback',
        scene: 'sky',
      },
      {
        tag: 'Jump to the solver',
        title: 'Switch seamlessly between memory practice and the matching solver',
        body: 'Use the top puzzle strip to toggle any puzzle between Trail practice and its full Solver workspace in one click.',
        points: [
          'Your selected puzzle carries over directly into the matching solver page.',
          'All six 3D models run locally in the browser with no download required.',
          'Ready for co-op play? Try Patterns, Mystery Duo, or Lantern Festival in Party.',
        ],
        visual: 'corners-2x2',
        scene: 'cosmos',
      },
    ],
  },
  party: {
    summaryLabel: 'Co-op Rubik’s Cube Pattern Relay Overview',
    summary:
      'Turn Rubik’s Cube patterns into a shared game for 1 to 4 players. In Patterns, race through six classic 3×3 cube patterns—from 1-move Rainbow Stripes to the 6-move 6-Face Checkerboard—solo or as a pass-and-play / code-relay team where every player’s move sets up the next turn.',
    cta: {
      title: 'Want to copy these cube patterns on a physical 3×3?',
      subtitle: 'Open the 3×3 Online Solver or tap "Make on a real cube" inside any pattern level',
      href: '/?mode=solve',
      puzzle: '333',
    },
    sectionHeading: 'How Pattern Relay works solo or with friends',
    steps: [
      {
        tag: '6 classic patterns',
        title: 'Solve six real cube patterns in 1 to 6 legal turns',
        body: 'Each level starts 1 to 6 moves away from a famous cube pattern. Every turn is verified across all 54 stickers so you always have a fair route to the goal.',
        points: [
          'Tap the target preview anytime for a full 6-face comparison.',
          'Swipe outer rows/columns to twist layers, or drag the center to inspect the back.',
          'Switch between 5 themed worlds (Sky, Lunar, Plush, Ocean, Cosmos) without losing stamps.',
        ],
        visual: 'coop-relay',
        scene: 'plush',
      },
      {
        tag: 'Pass or share code',
        title: 'Play together on one device or pass a relay code remotely',
        body: 'Choose 2 to 4 players so each person makes one move before handing off. Remote friends can paste your compact relay code or link—no accounts or live servers needed.',
        points: [
          'Every invite snapshot preserves the pattern, theme, team size, and moves played so far.',
          'Stuck on a branch? Undo steps back cleanly so your partner can pick a better turn.',
          'Finished rounds export a shareable result card with a fresh challenge code.',
        ],
        visual: 'playback',
        scene: 'lunar',
      },
      {
        tag: 'Make on a real cube',
        title: 'Follow the step-by-step recipe on a solved physical 3×3',
        body: 'Tap Make on a real cube to watch a separate formula demo from solved white-up / green-front without disturbing your active game.',
        points: [
          'Auto-rotates the camera to expose bottom and back turns clearly.',
          'Great for impressing friends with real Checkerboard and Cube-in-a-Cube patterns.',
          'Want more co-op modes? Switch tabs above to Mystery Duo or Lantern Festival.',
        ],
        visual: 'seven-stages',
        scene: 'ocean',
      },
    ],
  },
  blind: {
    summaryLabel: 'Mystery Duo Co-op Cube Game Overview',
    summary:
      'Mystery Duo pairs two players on a shared 3×3 cube: Player A inspects the hidden target and chooses one of two gold-framed sticker clues, then Player B rotates the chosen sticker into place. Swap roles across four rounds to reveal and save a shared constellation artwork.',
    cta: {
      title: 'Explore all three cooperative cube games',
      subtitle: 'Try Pattern Relay or 12-Player Lantern Festival right in your browser',
      href: '/?mode=party',
      puzzle: '333',
    },
    sectionHeading: 'How to play Mystery Duo together',
    steps: [
      {
        tag: 'Pick a clue',
        title: 'Player A sees the goal and chooses one gold-framed sticker',
        body: 'Start each round by picking the clearest sticker clue for your partner, then hide the screen before handing over the device or sending the snapshot code.',
        points: [
          'No timer stress—focus on picking a clue your partner can spot quickly.',
          'Works seamlessly on one phone/laptop or asynchronously via #blind= codes.',
          'Each completed round unlocks one star in your shared constellation.',
        ],
        visual: 'coop-relay',
        scene: 'cosmos',
      },
      {
        tag: 'Turn to match',
        title: 'Player B opens the clue and twists the sticker into the gold frame',
        body: 'Compare the two direction choices to see which turn brings the chosen sticker straight into the highlighted frame, then swap roles for the next round.',
        points: [
          'Visual move cues make the game accessible even for first-time cubers.',
          'Clear instant feedback on every turn without breaking the flow.',
          'Switch notation style anytime in Settings.',
        ],
        visual: 'playback',
        scene: 'sky',
      },
      {
        tag: 'Reveal & save',
        title: 'Finish four rounds to open your constellation blind box',
        body: 'After two clues each, both players unlock a combined constellation artwork you can download as a PNG or share with a link.',
        points: [
          'All artwork renders locally in your browser with zero sign-up.',
          'Start a fresh duo run anytime or jump into Lantern Festival for larger groups.',
          'Want to solve a real 3×3? Open Cube Solver from the top bar.',
        ],
        visual: 'daily-streak',
        scene: 'lunar',
      },
    ],
  },
  lantern: {
    summaryLabel: 'Lantern Festival Co-op Cube Game Overview',
    summary:
      'Lantern Festival brings 2 to 12 players together around one festive scene. On each turn, a player chooses a lantern color and matches a quick 1-to-3-move cube pattern to light their lantern—building a 12-lantern group artwork you can inspect and download as a PNG.',
    cta: {
      title: 'Want a 2-player clue challenge next?',
      subtitle: 'Try Mystery Duo or Pattern Relay in SolveJoy Party',
      href: '/?mode=party',
      puzzle: '333',
    },
    sectionHeading: 'How to light all 12 lanterns as a group',
    steps: [
      {
        tag: '2 to 12 players',
        title: 'Pick your team size and choose a lantern color on your turn',
        body: 'Great for classrooms, family gatherings, or remote friend groups. Each player claims a lantern color and takes a fast 1-to-3-turn cube puzzle.',
        points: [
          'Supports 2 to 12 players seamlessly on one device or by sharing snapshot codes.',
          'Short 1–3 move goals keep every turn approachable for beginners.',
          'Progress saves locally so a group can light lanterns across multiple sessions.',
        ],
        visual: 'coop-relay',
        scene: 'lunar',
      },
      {
        tag: 'Light each lantern',
        title: 'Match the pattern to light your lantern and pass the turn',
        body: 'Twist the 3D cube using swipes or buttons to hit the target pattern, light your lantern on the festival skyline, and pass the device or latest code to the next player.',
        points: [
          'Every lantern remembers which player lit it and in which color.',
          'Pass-and-play or async codes work with zero accounts or installs.',
          'Tap the festival canvas anytime to see everyone’s contributions.',
        ],
        visual: 'playback',
        scene: 'plush',
      },
      {
        tag: 'Save group art',
        title: 'Download the completed 12-lantern festival scene as a PNG',
        body: 'Once all twelve lanterns glow, save the finished group poster or share the festival snapshot card with everyone who joined.',
        points: [
          'Exports clean high-resolution story or square cards directly in the browser.',
          'Restart anytime for a new group without losing your other SolveJoy progress.',
          'Ready for solo practice? Try the Daily 3×3 Challenge or 7-Stage Course.',
        ],
        visual: 'daily-streak',
        scene: 'cosmos',
      },
    ],
  },
}

const ZH_OVERRIDES: Partial<Record<PseoPageKey, PseoPageContent>> = {
  learn: {
    summaryLabel: '关于 SolveJoy 在线魔方求解与 3D 入门',
    summary:
      '手里拿着打乱的魔方不知道从哪一面开始转？SolveJoy 是一款免费的浏览器端 3D 魔方求解器与互动入门工具，无需下载 App、无需注册登录。支持相机拍六面、3D 手动涂色与十字展开图导入，也可通过 6 关互动热身和 7 步新手教程，跟着动画一手一手学会复原三阶魔方。',
    cta: {
      title: '手里正拿着一颗打乱的真魔方？',
      subtitle: '立即打开三阶在线求解器 · 相机拍六面、3D 涂色与约 20 步 Kociemba 复原路线',
      href: '/?mode=solve',
      puzzle: '333',
    },
    sectionHeading: '三步上手 SolveJoy',
    steps: [
      {
        tag: '拍照或涂色',
        title: '几秒内录入魔方六面颜色',
        body: '用「拍六面」按提示逐面采集实物魔方，或直接在 3D 魔方与平面展开图上点击涂色，也支持导入十字形展开图。',
        points: [
          '保持白色中心朝上、绿色中心朝前，确保六个面的相对朝向准确。',
          '识别有偏差时在涂色模式点一下即可修正，每种颜色数量实时提示。',
          '所有图像识别都在浏览器本地完成，原始照片不会上传服务器。',
        ],
        visual: 'scan',
        scene: 'sky',
      },
      {
        tag: '可达性校验',
        title: '求解前自动排查不可能的色块布局',
        body: '在运行 Kociemba 两阶段求解前，系统会自动检查 6 色数量、中心唯一性、角块扭转与棱块翻转奇偶性。',
        points: [
          '54 格中每种颜色必须正好 9 格，六个中心块互不相同。',
          '若实物曾拆装导致单角扭转，校验器会直接提示具体原因而非卡死。',
          '想先练手？点「打乱」立即生成保证合法的三阶打乱局面。',
        ],
        visual: 'validate',
        scene: 'ocean',
      },
      {
        tag: '3D 逐步跟转',
        title: '不用死记公式，跟着 3D 动画一步步复原',
        body: '每一步都有高亮转动层和弯曲方向箭头，可在「图示 / 图示+记号 / 专业记号」间自由切换，并调节慢/中/快播放速度。',
        points: [
          '用上一步、下一步或键盘方向键逐拍对照手里真魔方转动。',
          '需要更短步数时，可切换「更短解法」继续优化步长。',
          '支持一键复制局面链接或导出分享图卡，换设备也能继续。',
        ],
        visual: 'playback',
        scene: 'cosmos',
      },
    ],
  },
  '333': {
    summaryLabel: '三阶魔方在线求解器简介',
    summary:
      'SolveJoy 三阶魔方在线求解器在浏览器 Web Worker 中本地运行 Kociemba 两阶段算法，免安装、免登录、不上传照片。支持相机拍六面、3D 涂色与十字展开图导入，自动校验魔方状态合法性并输出清晰 3D 逐步复原动画。',
    cta: {
      title: '想脱离求解器，自己学会独立还原三阶魔方？',
      subtitle: '进入七步新手完整课程 · 从白色十字到最后一个角块，3D 动画手把手带练',
      href: '/?mode=course',
      puzzle: '333',
    },
    sectionHeading: '三步完成三阶魔方在线求解',
    steps: [
      {
        tag: '录入六面',
        title: '拍六面、3D 涂色或导入十字展开图',
        body: '单张照片看不到魔方背面与底面。拿着实物魔方可选「拍六面」引导采集，或直接在 3D 模型与展开图上涂色。',
        points: [
          '拍摄时保持白心朝上（U）、绿心朝前（F），按提示依次拍完六面。',
          '涂色时可切「展开六面」一次性核对全部 54 格颜色。',
          '已有十字展开图截图？点「导入展开图」自动裁切并识别。',
        ],
        visual: 'scan',
        scene: 'sky',
      },
      {
        tag: '状态校验',
        title: '核对 9 格配比与物理可达性',
        body: '即使每种颜色都是 9 格，某一面录反也会无法还原。系统会在求解前完成完整物理可达性校验。',
        points: [
          '确认 6 个中心块颜色互不相同，每种颜色均为 9/9。',
          '特别核对顶面和底面靠近绿面那一排的颜色朝向。',
          '发现错格时直接点「涂色」修改或撤销，无需重拍。',
        ],
        visual: 'validate',
        scene: 'ocean',
      },
      {
        tag: '动画复原',
        title: '跟随 3D 动画与方向箭头逐步完成复原',
        body: '点击「自动求解」立即生成约 20 步复原序列，跟随高亮面和箭头一手一手转动即可完成。',
        points: [
          '支持下一步、上一步、空格键自动播放及自由拖拽视角。',
          '在设置中自由切换纯图示箭头、图示+记号或标准 U/R/F 记号。',
          '可复制 #state= 分享链接，把当前局面发给朋友或换设备继续。',
        ],
        visual: 'playback',
        scene: 'cosmos',
      },
    ],
  },
  '222': {
    summaryLabel: '二阶魔方在线求解器简介',
    summary:
      '二阶迷你魔方由 8 个角块、24 个色块组成，没有棱块与固定中心块。SolveJoy 免费在线二阶求解器会在浏览器本地校验角块唯一性与扭转奇偶性，并输出已验证的 3D 逐步复原路线。',
    cta: {
      title: '想学习二阶魔方新手复原方法？',
      subtitle: '查看二阶入门图文指南 · 第一层、顶层翻角与角块换位技巧',
      href: '/how-to-solve-a-2x2-rubiks-cube',
      puzzle: '222',
    },
    sectionHeading: '三步完成二阶魔方在线求解',
    steps: [
      {
        tag: '录入二阶',
        title: '随机合法打乱、手动转动或拍摄六面',
        body: '二阶魔方没有固定中心块，拍摄六面或手动录入时请保持统一的拿法方向。',
        points: [
          '点击随机打乱可立即生成合法的二阶练习局面。',
          '支持按 U、R、F、D、L、B 顺序用相机依次采集六面色块。',
          '支持手工逐步转动模拟你手头的二阶魔方状态。',
        ],
        visual: 'corners-2x2',
        scene: 'plush',
      },
      {
        tag: '扭转校验',
        title: '自动检查角块唯一性与角块扭转奇偶性',
        body: '真实二阶魔方不可能出现单个角块独立扭转，系统会在求解前自动拦截非法状态。',
        points: [
          '自动识别重复角块或不可能的三色角块组合。',
          '校验 8 个角块方向和模 3 为 0，避免误拍导致求解卡死。',
          '每条生成路线都会在本地验证最终回到复原态。',
        ],
        visual: 'validate',
        scene: 'sky',
      },
      {
        tag: '简短回放',
        title: '在 3D 迷你魔方上逐步跟转复原',
        body: '二阶解法通常只需 7 到 11 步，配合 3D 演示能直观理解每次转动对角块位置和朝向的影响。',
        points: [
          '支持单步前进、后退与自动播放，自由拖拽查看背面角块。',
          '顶部切换条可一键切入二阶记忆闯关，训练逆向还原手感。',
          '完全在浏览器本地运行，免下载安装。',
        ],
        visual: 'playback',
        scene: 'ocean',
      },
    ],
  },
  '444': {
    summaryLabel: '四阶魔方在线求解与练习简介',
    summary:
      '四阶魔方拥有 96 格色块、可移动的 2×2 中心块、双棱配对、双层宽转（Uw、Rw、Fw）及偶阶特殊情况。SolveJoy 提供四阶合法打乱、宽层手动转动、拍照检查与已验证的 3D 反向回放路线。',
    cta: {
      title: '四阶遇到单棱翻转或对棱互换（Parity）？',
      subtitle: '查看四阶降阶法与特殊情况图文教程 · 中心、合棱与 OLL/PLL 特殊情况',
      href: '/how-to-solve-a-4x4-rubiks-cube',
      puzzle: '444',
    },
    sectionHeading: '三步练习四阶魔方宽转与复原回放',
    steps: [
      {
        tag: '宽层记号',
        title: '掌握外层转动与双层宽转（Uw、Rw、Fw）',
        body: '四阶魔方通过双层宽转来拼中心与合棱，同时保护已拼好的块。',
        points: [
          '点击随机打乱生成合法四阶局面，或在手工模式练习单层与宽层转动。',
          '3D 四阶模型与 96 格展开图实时联动，方便核对每一格变化。',
          '支持拍照录入检查手里四阶魔方的色块分布。',
        ],
        visual: 'wide-4x4',
        scene: 'ocean',
      },
      {
        tag: '清晰边界',
        title: '面向生成打乱与已知历史的已验证反向回放',
        body: '任意四阶局面需多阶段降阶与特殊情况搜索，本页明确说明练习范围并确保每条回放路线均通过校验。',
        points: [
          '对系统生成的合法打乱和记录的手工步骤提供已验证复原路线。',
          '每一步都会实时校验并确认最终还原六面。',
          '搭配四阶降阶教程学习中心配色与 OLL/PLL 特殊情况。',
        ],
        visual: 'validate',
        scene: 'sky',
      },
      {
        tag: '3D 回放',
        title: '逐步回看宽层转动与全 96 格状态',
        body: '随时暂停或回退任意一步宽转，直观观察棱块如何拆分与配对。',
        points: [
          '支持上一步、下一步与自动播放，节奏可自由掌控。',
          '拖拽 3D 模型检查对面中心块是否符合正确配色方案。',
          '可从顶部切换至四阶互动指南或闯关模式专项练习。',
        ],
        visual: 'playback',
        scene: 'lunar',
      },
    ],
  },
  '555': {
    summaryLabel: '五阶魔方在线练习求解器简介',
    summary:
      '五阶教授魔方包含 150 格色块、固定中心锚点与三联棱块。SolveJoy 提供合法五阶随机打乱、外层与宽层转动、拍照检查、150 字符状态导入与已验证的 3D 分步回放。',
    cta: {
      title: '想先看五阶宽转的 3D 示范？',
      subtitle: '打开五阶互动指南 · 先熟悉单层与宽层区别再挑战完整打乱',
      href: '/?mode=guide&cube=555',
      puzzle: '555',
    },
    sectionHeading: '三步使用五阶魔方在线练习求解器',
    steps: [
      {
        tag: '150 格控制',
        title: '生成合法五阶打乱、宽转练习或粘贴 150 格状态',
        body: '五阶为奇数阶魔方，六个中心块位置固定，可像三阶一样作为稳定的配色基准。',
        points: [
          '点击随机打乱获取合法五阶练习序列。',
          '在手工模式练习外层及宽层转动（Uw、Rw、Fw、Dw、Lw、Bw）。',
          '支持粘贴 150 字符状态串或拍照核对实物五阶。',
        ],
        visual: 'big-5x5',
        scene: 'lunar',
      },
      {
        tag: '历史校验',
        title: '透明的已知历史练习求解与状态验证',
        body: '针对生成的打乱和手动操作历史，系统本地校验并生成可完整复原的 3D 路线。',
        points: [
          '完整记录每次手工单层与宽层操作。',
          '回放结束自动验证全部 6 面 150 格归位。',
          '展开图与 3D 视图同步呈现，大阶魔方也能一眼看清。',
        ],
        visual: 'validate',
        scene: 'sky',
      },
      {
        tag: '分步回看',
        title: '耐心按拍回看长步数五阶复原序列',
        body: '可随时点击步骤条跳转到指定步，自由旋转视角核对细节。',
        points: [
          '清晰区分单层与双层宽转步骤，避免漏层。',
          '支持逐步跟转与自动播放，免安装即开即用。',
          '点击顶部可切换五阶闯关，巩固宽转逆向手感。',
        ],
        visual: 'playback',
        scene: 'ocean',
      },
    ],
  },
  pyraminx: {
    summaryLabel: '金字塔魔方在线求解器简介',
    summary:
      '金字塔魔方（Pyraminx）是 WCA 四面体魔方，每次沿角轴旋转 120°。SolveJoy 在线金字塔求解器支持大写主转（U、R、L、B）与小写小尖（u、r、l、b）记号，并在浏览器本地完成求解与 3D 逐步回放。',
    cta: {
      title: '还不熟悉 120° 角轴转动与小写小尖记号？',
      subtitle: '打开金字塔互动指南 · 3D 直观对比主转与小尖转动',
      href: '/?mode=guide&cube=pyraminx',
      puzzle: 'pyraminx',
    },
    sectionHeading: '三步完成金字塔魔方在线求解',
    steps: [
      {
        tag: '120° 与小尖',
        title: '分清大写主转与小写小尖转动',
        body: '大写字母（U、R、L、B）旋转整层 120°，小写字母（u、r、l、b）只旋转最外侧小尖。',
        points: [
          '一键生成合法的 WCA 金字塔随机打乱。',
          '支持手工测试顺时针与逆时针（带撇号）120° 转动。',
          '实物复原时先对齐四个小尖，它们与内部中心相互独立。',
        ],
        visual: 'pyraminx-tips',
        scene: 'cosmos',
      },
      {
        tag: '本地求解',
        title: '浏览器端即时求解并验证复原结果',
        body: '点击 AI 求解即可在本地生成已验证的短步数金字塔解法，无需下载客户端。',
        points: [
          '每条解法都会在本地确认回到完整四面复原态。',
          '绝大多数打乱可在 11 步以内完成复原。',
          '金字塔每次有效转动均为 120°，不存在 180° 的 2 步记号。',
        ],
        visual: 'validate',
        scene: 'sky',
      },
      {
        tag: '3D 演示',
        title: '跟随 3D 四面体动画逐步跟转',
        body: '通过 3D 动画直观看到哪个顶点在转、转向哪里，比纯文字公式更易上手。',
        points: [
          '支持单步前进、后退与自动播放。',
          '保持固定底面朝下，按动画逐拍跟转对应顶点。',
          '可从顶部进入金字塔闯关模式练习逆向还原。',
        ],
        visual: 'playback',
        scene: 'plush',
      },
    ],
  },
  skewb: {
    summaryLabel: '斜转魔方（Skewb）在线求解器简介',
    summary:
      '斜转魔方（Skewb）静止时外形像六面立方体，但每次转动会围绕对角角轴将整半颗魔方旋转 120°。SolveJoy 在线斜转求解器支持合法打乱、U/R/L/B 角轴手动转动与浏览器本地 3D 校验求解。',
    cta: {
      title: '想先看懂斜转 120° 斜切角轴怎么动？',
      subtitle: '打开斜转互动指南 · 3D 慢放演示每一次角轴翻转',
      href: '/?mode=guide&cube=skewb',
      puzzle: 'skewb',
    },
    sectionHeading: '三步完成斜转魔方在线求解',
    steps: [
      {
        tag: '斜切角轴',
        title: '理解围绕角轴的 120° 半体旋转',
        body: '斜转并非按常规平面切层，每次转动（U、R、L、B）会同时带动四个角块和三个菱形中心。',
        points: [
          '点击随机打乱生成合法 WCA 斜转局面。',
          '使用手工按钮体验顺时针与逆时针 120° 角轴转动。',
          '斜转每个轴为三倍对称，只有顺逆时针 120°，没有 180° 记号。',
        ],
        visual: 'skewb-axis',
        scene: 'sky',
      },
      {
        tag: '本地校验',
        title: '几秒内生成已验证的短步数斜转解法',
        body: '在浏览器本地直接算出复原步骤，并校验每一步最终回到六面纯色状态。',
        points: [
          '任意合法斜转局面均可在 11 步以内复原（斜转上帝之数）。',
          '全程本地运行，无需安装 App 或登录账号。',
          '下方记号说明随时可查各字母对应的角轴方向。',
        ],
        visual: 'validate',
        scene: 'ocean',
      },
      {
        tag: '3D 回放',
        title: '在 3D 模型上直观跟转斜切动作',
        body: '斜转的空间切割看 3D 动画远比背字母轻松，随时暂停拖拽查看背面中心块。',
        points: [
          '支持下一步、上一步与自动播放。',
          '自由旋转视角核对底面与背面的菱形中心色。',
          '可切换至顶部斜转闯关练习 1–3 步逆向还原。',
        ],
        visual: 'playback',
        scene: 'cosmos',
      },
    ],
  },
  course: {
    summaryLabel: '三阶魔方七关入门教程简介',
    summary:
      '想不靠求解器、真正自己独立还原三阶魔方？SolveJoy 免费七关互动教程带你用同一颗打乱魔方按层先法通关：白色十字、白角归位、补齐中层、黄色十字、黄棱对色、黄角找位、翻正黄角，配 3D 示范、小考与真魔方同步跟练。',
    cta: {
      title: '手里的三阶魔方已经打乱、想马上还原？',
      subtitle: '打开 3×3 在线魔方求解器 · 拍六面或涂色快速生成解法',
      href: '/?mode=solve',
      puzzle: '333',
    },
    sectionHeading: '层先法七关如何帮你真正学会还原三阶魔方',
    steps: [
      {
        tag: '第 1–3 关',
        title: '先拼好白色十字、四个白角与中层棱块',
        body: '全程保持白心朝上、绿心朝前。每关都会校验魔方真实状态，帮你理解每一块为什么归位，而不是死记硬背长串公式。',
        points: [
          '第 1 关先在黄心旁凑出小白花，再对齐侧色翻上顶面组成白色十字。',
          '第 2 关按三色找准角落，把四个白色角块准确送入顶层。',
          '第 3 关对照侧色与朝向，将四条中层棱块稳妥插入。',
        ],
        visual: 'seven-stages',
        scene: 'sky',
      },
      {
        tag: '第 4–7 关',
        title: '分四步轻松搞定底层黄色：十字、对色、找位、翻正',
        body: '把最难的最后一层拆成四个一眼看懂的小目标，每关附带识别小考与 3 组可播放实例，覆盖所有常见情况。',
        points: [
          '第 4、5 关先翻出黄色十字，再把四条黄棱的侧色对准各自中心。',
          '第 6 关按三种颜色轮换，把四个黄角送到各自正确的位置。',
          '第 7 关盯住右前下角连续翻正，最后对齐底层完成六面复原。',
        ],
        visual: 'playback',
        scene: 'ocean',
      },
      {
        tag: '跟练或自测',
        title: '自由切换「跟着练」「自己试」与真魔方同步模式',
        body: '第一遍跟着 3D 箭头完整通关，随后切到「自己试」换新打乱独立挑战，也可以拿起手里的真魔方同步跟转。',
        points: [
          '观看演示或实例回放不会覆盖你已保存的七关进度。',
          '「自己试」卡住时，可从当前局面一键切回「跟着练」。',
          '进度保存在本地浏览器中，随时回来接着练。',
        ],
        visual: 'scan',
        scene: 'plush',
      },
    ],
  },
  guide: {
    summaryLabel: '全系列 3D 魔方互动指南简介',
    summary:
      '告别看不懂的平面静态箭头图。SolveJoy 3D 互动指南用可拖拽、可暂停的立体魔方演示三阶七步层先法，并涵盖二阶、四阶、五阶、金字塔与斜转入门示例，支持图示/专业记号切换与真魔方对照摆盘。',
    cta: {
      title: '想用同一颗魔方从头练完七关复原？',
      subtitle: '进入三阶魔方七关教程 · 关卡校验与真魔方跟练',
      href: '/?mode=course',
      puzzle: '333',
    },
    sectionHeading: '三招高效用好这份 3D 魔方互动指南',
    steps: [
      {
        tag: '慢放回看',
        title: '随时暂停、回退并从任意角度观察每一步转动',
        body: '平面图解常常遮挡背面与底面变化。在 3D 模型上，你可以自由旋转视角，把每个关键手法拆成单步反复看清。',
        points: [
          '点击下一步或上一步，逐拍拆解四步手法与换棱动作。',
          '开启本关提示，用通俗口诀掌握找块与判断方向的规律。',
          '在指南里浏览任意关卡都不会影响已保存的七关闯关记录。',
        ],
        visual: 'seven-stages',
        scene: 'sky',
      },
      {
        tag: '六大魔方',
        title: '一键切换三阶、二阶、四阶、五阶、金字塔与斜转指南',
        body: '通过顶部魔方切换条，直观对比二阶角块转动、四/五阶宽层双转、金字塔 120° 尖角与斜转角轴切割。',
        points: [
          '每种魔方均采用真实几何 3D 模型与官方 WCA 标准记号。',
          '可从任意魔方指南直达对应的在线求解器页面。',
          '也可进入「六种魔方闯关」通过 1–3 步逆向记忆锻炼手感。',
        ],
        visual: 'wide-4x4',
        scene: 'ocean',
      },
      {
        tag: '真魔方跟练',
        title: '在手里摆出同款示例局面，照着 3D 动画同步复原',
        body: '点击「摆出示例」把复原好的真魔方打成屏幕同款状态，再一步步跟着动画亲手转回来。',
        points: [
          '整个过程保持白心朝上、绿心朝前，不迷失方向。',
          '在设置中自由切换「图示」「图示 + 记号」或「专业记号」。',
          '魔方已经打乱？可直接打开三阶求解器拍六面求最短路线。',
        ],
        visual: 'playback',
        scene: 'cosmos',
      },
    ],
  },
  daily: {
    summaryLabel: '每日三阶魔方挑战简介',
    summary:
      '每天花两分钟练出魔方空间感。SolveJoy「每日一题」按日期为全球玩家生成同一道 5 步合法打乱，且只涉及正面、顶面与右面三个可见面，无需背公式即可在 3D 画面里观察色块、倒推还原。',
    cta: {
      title: '热身完了，想挑战完整三阶七关复原？',
      subtitle: '开始七关入门教程 · 从 5 步热身进阶到独立还原六面',
      href: '/?mode=course',
      puzzle: '333',
    },
    sectionHeading: '每日三阶魔方挑战怎么玩',
    steps: [
      {
        tag: '每日同题',
        title: '按日历日期生成的固定 5 步打乱，全球同场比拼',
        body: '每天零点解锁一道全新的 R、U、F 合法 5 步题，随时开局，也能通过分享链接重玩往期题目。',
        points: [
          '只转动可见三面（R、U、F），色块去向一目了然，新手也能推理还原。',
          '分享链接自带对应日期，跨时区好友也能玩同一颗魔方。',
          '无需登录注册，没有打卡焦虑，随时随地轻松来一局。',
        ],
        visual: 'daily-streak',
        scene: 'sky',
      },
      {
        tag: '直接滑转',
        title: '在魔方上直接滑动外层，或点箭头与键盘完成还原',
        body: '悬停贴纸点悬浮箭头、直接滑转魔方外层，或用键盘 U、R、F（配 Shift 逆转）快速操作。',
        points: [
          '拖动魔方中心即可自由旋转视角，核对侧面颜色是否对齐。',
          '转偏了随时点「退一步」撤回，轻松尝试不同思路。',
          '也可照着在手里的真魔方上摆出同款，顺便练指法。',
        ],
        visual: 'playback',
        scene: 'plush',
      },
      {
        tag: '分享战绩',
        title: '把今天的同款挑战链接或精美图卡发给好友',
        body: '通关后或想和朋友比手速，一键导出 9:16 竖版海报或 1:1 方图，附带直达今日题目的链接。',
        points: [
          '好友打开后从干净打乱态开始，不会剧透你的解法与步数。',
          '页面加载后全程本地运行，保护隐私零账号追踪。',
          '想解更复杂的打乱？随时切换到三阶求解器或七关教程。',
        ],
        visual: 'coop-relay',
        scene: 'cosmos',
      },
    ],
  },
  trail: {
    summaryLabel: '六种魔方记忆闯关简介',
    summary:
      '好奇二阶、三阶、金字塔、斜转、四阶与五阶分别怎么转？「六种魔方闯关」把转动识别变成轻松的记忆小游戏：看清真实 3D 模型演示的 1 到 3 步打乱，再从最后一步倒序选出反方向，集齐六枚魔方印章。',
    cta: {
      title: '想完整求解这六种魔方的任意打乱？',
      subtitle: '打开全系列魔方求解器 · 覆盖 2×2、3×3、4×4、5×5、金字塔与斜转',
      href: '/?mode=solve',
      puzzle: '333',
    },
    sectionHeading: '六种魔方记忆闯关如何快速建立空间直觉',
    steps: [
      {
        tag: '观察打乱',
        title: '在每种魔方的真实 3D 几何上观看 1–3 步动画',
        body: '每一关都会播放一小段合法转法，从二阶纯角块到金字塔 120° 尖角，再到四阶、五阶双层宽转。',
        points: [
          '没看清顺序时，随时点击「重看打乱」再看一遍。',
          '重点体会四阶和五阶中 Rw、Uw 宽层转动如何一次带走两层。',
          '六种魔方可按任意顺序挑战，集齐的印章保存在本机浏览器。',
        ],
        visual: 'memory-trail',
        scene: 'ocean',
      },
      {
        tag: '倒序还原',
        title: '从最后一步倒着转回去，掌握“逆向思考”核心',
        body: '倒推前一步的逆操作，是理解魔方手法与交换子的基础。先撤回最后那一层，把顺时针反转为逆时针。',
        points: [
          '选错方向也不会重置整题，你可以安心对比前后差异。',
          '直观箭头与官方 WCA 记号并排展示，边玩边自然认全字母。',
          '全部六种通关即可点亮整本魔方图鉴。',
        ],
        visual: 'playback',
        scene: 'sky',
      },
      {
        tag: '无缝求解',
        title: '在闯关练习与对应求解器之间一键切换',
        body: '点击顶部魔方条即可在同一颗魔方的记忆闯关与完整求解器之间自由来回切换。',
        points: [
          '当前选中的魔方类型会自动带入对应求解器页面。',
          '六套 3D 模型全部在浏览器本地运行，免下载即开即玩。',
          '想和朋友一起玩？试试「一起玩」里的图案接力、双人盲盒与拼灯会。',
        ],
        visual: 'corners-2x2',
        scene: 'cosmos',
      },
    ],
  },
  party: {
    summaryLabel: '花样派对 · 魔方图案接力简介',
    summary:
      '把经典魔方花样变成 1 至 4 人的互动小游戏。在「图案接力」中，你可以独自或拉上好友轮流转动，在 1 到 6 步内拼出彩虹条纹、甜心夹心、方中有方、六面棋盘等六大经典花样，并支持在真魔方上跟做同款。',
    cta: {
      title: '想把手里的三阶魔方也拼出同款漂亮花样？',
      subtitle: '打开三阶求解器，或在任意花样关里点「真魔方做同款」',
      href: '/?mode=solve',
      puzzle: '333',
    },
    sectionHeading: '单人闯关与好友图案接力怎么玩',
    steps: [
      {
        tag: '六大经典花样',
        title: '在 1 到 6 步合法转动内拼出六面目标图案',
        body: '每关都距离经典魔方花样仅 1 至 6 步，所有状态均按 54 格真实校验，保证每一关都有清晰可解的路线。',
        points: [
          '随时点击右侧目标缩略图，展开对比六面完整配色。',
          '直接滑动魔方外层转动，或拖动中心旋转查看背面。',
          '自由切换晴空、新年、毛绒、海底、星际五大主题世界，进度通用。',
        ],
        visual: 'coop-relay',
        scene: 'plush',
      },
      {
        tag: '同屏或接力码',
        title: '同设备轮流传递，或发接力码异地合作接棒',
        body: '支持 2 到 4 人接力，每人转一步再交给下一位。异地好友粘贴短短一串接力码即可续接局面，无需登录服务器。',
        points: [
          '每个接力码完整保留花样、主题、人数与已走步数快照。',
          '走岔了可以退回一步，让搭档换个更巧的方向。',
          '拼好后一键保存精美作品图卡，分享给朋友发起同款挑战。',
        ],
        visual: 'playback',
        scene: 'lunar',
      },
      {
        tag: '真魔方做同款',
        title: '用复原好的实体三阶魔方跟着分步动画做出同款',
        body: '点击「真魔方做同款」即可开启独立配方回放，白心朝上、绿心朝前，完全不打扰当前对局进度。',
        points: [
          '自动旋转视角清晰展示底面与背面转动，照着做零出错。',
          '轻松在真魔方上秀出六面棋盘、方中有方等高颜值花样。',
          '想玩更多合作模式？切换上方标签体验双人盲盒与多人拼灯会。',
        ],
        visual: 'seven-stages',
        scene: 'ocean',
      },
    ],
  },
  blind: {
    summaryLabel: '双人盲盒 · 协作猜转魔方简介',
    summary:
      '「双人盲盒」让两位玩家围绕同一颗三阶魔方默契配合：玩家 A 查看隐藏目标并挑选一颗金框贴纸线索，玩家 B 把搭档指定的贴纸转进金框。四轮攻守互换后，共同开启专属星座盲盒并保存纪念图卡。',
    cta: {
      title: '探索全部三种多人协作魔方玩法',
      subtitle: '在浏览器里直接开玩图案接力或 12 人拼灯会',
      href: '/?mode=party',
      puzzle: '333',
    },
    sectionHeading: '双人盲盒三步轻松开玩',
    steps: [
      {
        tag: '挑选线索',
        title: '出题方查看目标图案，任选一张金框贴纸发给搭档',
        body: '每轮先挑出一张最容易辨认的星际贴纸作为线索，再把设备递给搭档或发送本轮盲盒码。',
        points: [
          '没有倒计时压迫，专心挑出让搭档一眼看懂的好线索。',
          '既支持同屏面对面传递，也支持异地通过盲盒码异步接力。',
          '每成功接住一轮，就为你们的星座点亮一颗星。',
        ],
        visual: 'coop-relay',
        scene: 'cosmos',
      },
      {
        tag: '转动接星',
        title: '接棒方打开提示，把搭档选中的贴纸转入金色方框',
        body: '对比按钮上预览的落框图案，判断正确转动方向让目标贴纸精准入框，随后互换角色进入下一轮。',
        points: [
          '直观的图示预览让从未玩过魔方的朋友也能一秒上手。',
          '每一步都有即时动画反馈，转错也能退回重选。',
          '随时可在设置中切换提示风格与音效。',
        ],
        visual: 'playback',
        scene: 'sky',
      },
      {
        tag: '开启盲盒',
        title: '完成四轮默契配合，解锁并保存专属星座纪念图',
        body: '双方各出两题、各转两步后即可打开星座盲盒，免费下载高清 PNG 作品或复制链接留念。',
        points: [
          '图卡全部在浏览器本地生成，零注册、不上传隐私。',
          '可随时再开一盒新星座，或邀请更多人加入「多人拼灯会」。',
          '想还原手里的真魔方？随时点击顶部「魔方求解」。',
        ],
        visual: 'daily-streak',
        scene: 'lunar',
      },
    ],
  },
  lantern: {
    summaryLabel: '多人拼灯会 · 团队协作魔方简介',
    summary:
      '「多人拼灯会」支持 2 至 12 位玩家共绘一幅节日夜景。轮到自己时，挑选喜欢的灯色并完成一道 1 至 3 步的魔方小图案，即可在夜空中点亮属于自己的花灯，最终合绘成十二盏齐亮的团队画作并导出 PNG。',
    cta: {
      title: '想再体验一局双人默契挑战？',
      subtitle: '前往「一起玩」试试双人盲盒或图案接力',
      href: '/?mode=party',
      puzzle: '333',
    },
    sectionHeading: '如何和朋友一起点亮十二盏花灯',
    steps: [
      {
        tag: '2 至 12 人',
        title: '设定队伍人数，轮流挑选心仪的灯笼颜色',
        body: '非常适合课堂互动、家庭聚会或线上好友群接龙。每位玩家认领灯色并完成一道轻快的 1–3 步小魔方。',
        points: [
          '支持 2 至 12 人同设备传玩，或用灯会码跨设备接龙。',
          '短步数目标让新手与小朋友也能轻松点亮花灯。',
          '进度保存在本地，团队可以分几次慢慢把十二盏灯全部点亮。',
        ],
        visual: 'coop-relay',
        scene: 'lunar',
      },
      {
        tag: '点亮花灯',
        title: '拼出右侧目标花样点亮一盏灯，并传给下一位',
        body: '在 3D 魔方上直接滑转或点箭头完成图案，夜空中立即升起带玩家编号的彩色花灯，再把设备或最新灯会码传给下一位。',
        points: [
          '每盏花灯都会记录点亮它的玩家编号与专属颜色。',
          '免账号、免安装，打开网页就能接棒续玩。',
          '随时点击「欣赏灯会」全屏查看大家的合力成果。',
        ],
        visual: 'playback',
        scene: 'plush',
      },
      {
        tag: '保存作品',
        title: '十二盏灯全部点亮后，一键保存高清灯会画作',
        body: '全员通关后可直接下载完整十二盏花灯夜景 PNG，或生成分享图卡发到群里留作纪念。',
        points: [
          '浏览器本地高清渲染，支持竖版与方图卡片分享。',
          '随时可重新开局换新队伍，不影响其他玩法进度。',
          '想独自练手？试试「每日一题」或三阶七关教程。',
        ],
        visual: 'daily-streak',
        scene: 'cosmos',
      },
    ],
  },
}

const LOCALIZED_PSEO: Partial<Record<Language, PseoLocalePack>> = {
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].pseo,
  ja: LOCALE_UPGRADES.ja.pseo,
  ko: LOCALE_UPGRADES.ko.pseo,
  ru: EXTRA_LOCALES.ru.pseo,
  es: EXTRA_LOCALES.es.pseo,
  pt: EXTRA_LOCALES.pt.pseo,
  de: EXTRA_LOCALES.de.pseo,
  fr: LOCALE_UPGRADES.fr.pseo,
}

export function getPseoPageContent(key: PseoPageKey, language: Language): PseoPageContent {
  if (language === 'zh' && ZH_OVERRIDES[key]) return ZH_OVERRIDES[key]!
  const pack = LOCALIZED_PSEO[language]
  if (pack?.pages[key]) return pack.pages[key]!
  return EN_PAGES[key]
}

export function getPuzzleCategories(language: Language): readonly PuzzleCategoryCard[] {
  if (language === 'zh') return ZH_CATEGORIES
  return LOCALIZED_PSEO[language]?.categories ?? EN_CATEGORIES
}

export function pseoCategoryHeading(language: Language) {
  if (language === 'zh') {
    return {
      heading: '全部 6 大魔方分类求解与 3D 教程',
      lead: '从二阶迷你魔方到五阶教授魔方，再到金字塔与斜转，每种魔方都有独立 3D 模型、专属记号与对应求解器。',
    }
  }
  const localized = LOCALIZED_PSEO[language]?.categoryHeading
  if (localized) return localized
  return {
    heading: 'All 6 Twisty Puzzle Solvers & Interactive 3D Guides',
    lead: 'Every puzzle in SolveJoy has its own geometry, official move notation, honest solve scope, and step-by-step 3D playback.',
  }
}
