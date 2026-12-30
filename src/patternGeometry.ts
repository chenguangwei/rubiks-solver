import { getPuzzleGeometryByName } from 'cubing/puzzle-geometry'
import type { CubingPatternState } from './puzzles/cubingPattern'
import type { TurnCandidate, Vec2Tuple, Vec3Tuple } from './directTurn'
import { computeScreenTangent } from './directTurn'

export type PatternPuzzleKind = 'pyraminx' | 'skewb'

export type PatternStickerGeom = {
  id: string
  orbit: string
  ord: number
  ori: number
  solvedColor: string
  /** 3D vertices of the slightly-inset raised sticker polygon (triangle or quad). */
  vertices: readonly Vec3Tuple[]
  center: Vec3Tuple
  normal: Vec3Tuple
}

export type PatternMoveDef = {
  move: string
  inverse: string
  axis: Vec3Tuple
  stepRad: number
  /** Map from orbit name -> Set of piece indices moved by this turn. */
  moved: Readonly<Record<string, ReadonlySet<number>>>
}

export type PatternPuzzleModel = {
  kind: PatternPuzzleKind
  /** Dark backing faces of the solid polyhedron. */
  backingFaces: readonly (readonly Vec3Tuple[])[]
  stickers: readonly PatternStickerGeom[]
  stickerByKey: ReadonlyMap<string, PatternStickerGeom>
  moves: readonly PatternMoveDef[]
  moveByName: ReadonlyMap<string, { def: PatternMoveDef; sign: 1 | -1 }>
  orbitNumOri: Readonly<Record<string, number>>
}

// Harmonize cubing.js raw hex colors with SolveJoy's high-contrast toy palette.
const PALETTE_MAP: Record<string, string> = {
  '#44ee00': '#0ec976',
  '#f4f400': '#ffe61a',
  '#ff0000': '#d80b2a',
  '#2266ff': '#1c7cf0',
  '#ffffff': '#ffffff',
  '#ff8000': '#ff7300',
}

function tuneColor(hex: string): string {
  return PALETTE_MAP[hex.toLowerCase()] ?? hex
}

function sub(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

function cross(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function normalize(v: Vec3Tuple): Vec3Tuple {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}

function dot(a: Vec3Tuple, b: Vec3Tuple): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function parseCoords(flat: readonly number[]): Vec3Tuple[] {
  const pts: Vec3Tuple[] = []
  for (let i = 0; i + 2 < flat.length; i += 3) {
    pts.push([flat[i]!, flat[i + 1]!, flat[i + 2]!])
  }
  return pts
}

function centroid(pts: readonly Vec3Tuple[]): Vec3Tuple {
  const n = pts.length || 1
  let x = 0
  let y = 0
  let z = 0
  for (const p of pts) {
    x += p[0]
    y += p[1]
    z += p[2]
  }
  return [x / n, y / n, z / n]
}

function outwardNormal(pts: readonly Vec3Tuple[], center: Vec3Tuple): Vec3Tuple {
  if (pts.length < 3) return normalize(center)
  const n = normalize(cross(sub(pts[1]!, pts[0]!), sub(pts[2]!, pts[0]!)))
  return dot(n, center) >= 0 ? n : [-n[0], -n[1], -n[2]]
}

function insetAndLift(
  pts: readonly Vec3Tuple[],
  center: Vec3Tuple,
  normal: Vec3Tuple,
  inset: number,
  lift: number,
): Vec3Tuple[] {
  return pts.map(p => [
    p[0] + (center[0] - p[0]) * inset + normal[0] * lift,
    p[1] + (center[1] - p[1]) * inset + normal[1] * lift,
    p[2] + (center[2] - p[2]) * inset + normal[2] * lift,
  ])
}

const SQRT_2_3 = Math.sqrt(2 / 3)
const SQRT_2_DIV_3 = Math.sqrt(2) / 3
const INV_SQRT3 = 1 / Math.sqrt(3)
const STEP_120 = (2 * Math.PI) / 3

const PYRAMINX_MOVES: readonly PatternMoveDef[] = [
  {
    move: 'U',
    inverse: "U'",
    axis: [0, 1, 0],
    stepRad: -STEP_120,
    moved: { CORNERS2: new Set([0]), CORNERS: new Set([0]), EDGES: new Set([0, 1, 5]) },
  },
  {
    move: 'R',
    inverse: "R'",
    axis: [SQRT_2_3, -1 / 3, SQRT_2_DIV_3],
    stepRad: -STEP_120,
    moved: { CORNERS2: new Set([2]), CORNERS: new Set([2]), EDGES: new Set([2, 3, 5]) },
  },
  {
    move: 'L',
    inverse: "L'",
    axis: [-SQRT_2_3, -1 / 3, SQRT_2_DIV_3],
    stepRad: -STEP_120,
    moved: { CORNERS2: new Set([3]), CORNERS: new Set([3]), EDGES: new Set([0, 2, 4]) },
  },
  {
    move: 'B',
    inverse: "B'",
    axis: [0, -1 / 3, -2 * SQRT_2_DIV_3],
    stepRad: -STEP_120,
    moved: { CORNERS2: new Set([1]), CORNERS: new Set([1]), EDGES: new Set([1, 3, 4]) },
  },
  {
    move: 'u',
    inverse: "u'",
    axis: [0, 1, 0],
    stepRad: -STEP_120,
    moved: { CORNERS2: new Set([0]) },
  },
  {
    move: 'r',
    inverse: "r'",
    axis: [SQRT_2_3, -1 / 3, SQRT_2_DIV_3],
    stepRad: -STEP_120,
    moved: { CORNERS2: new Set([2]) },
  },
  {
    move: 'l',
    inverse: "l'",
    axis: [-SQRT_2_3, -1 / 3, SQRT_2_DIV_3],
    stepRad: -STEP_120,
    moved: { CORNERS2: new Set([3]) },
  },
  {
    move: 'b',
    inverse: "b'",
    axis: [0, -1 / 3, -2 * SQRT_2_DIV_3],
    stepRad: -STEP_120,
    moved: { CORNERS2: new Set([1]) },
  },
]

const SKEWB_MOVES: readonly PatternMoveDef[] = [
  {
    move: 'U',
    inverse: "U'",
    axis: [INV_SQRT3, -INV_SQRT3, INV_SQRT3],
    stepRad: STEP_120,
    moved: { CORNERS: new Set([0, 1, 6, 7]), CENTERS: new Set([3, 4, 5]) },
  },
  {
    move: 'R',
    inverse: "R'",
    axis: [INV_SQRT3, -INV_SQRT3, -INV_SQRT3],
    stepRad: -STEP_120,
    moved: { CORNERS: new Set([1, 2, 5, 7]), CENTERS: new Set([1, 2, 5]) },
  },
  {
    move: 'L',
    inverse: "L'",
    axis: [-INV_SQRT3, -INV_SQRT3, INV_SQRT3],
    stepRad: -STEP_120,
    moved: { CORNERS: new Set([0, 2, 4, 7]), CENTERS: new Set([0, 2, 4]) },
  },
  {
    move: 'B',
    inverse: "B'",
    axis: [-INV_SQRT3, -INV_SQRT3, -INV_SQRT3],
    stepRad: -STEP_120,
    moved: { CORNERS: new Set([4, 5, 6, 7]), CENTERS: new Set([2, 4, 5]) },
  },
]

const cache = new Map<PatternPuzzleKind, PatternPuzzleModel>()

export function getPatternPuzzleModel(kind: PatternPuzzleKind): PatternPuzzleModel {
  const existing = cache.get(kind)
  if (existing) return existing

  const pg = getPuzzleGeometryByName(kind, { allMoves: true, addRotations: true })
  const td = pg.get3d()

  const backingFaces = td.faces.map(f => {
    const raw = parseCoords(f.coords)
    const c = centroid(raw)
    const n = outwardNormal(raw, c)
    // Ensure consistent outward winding for Three.js front-face rendering.
    const crossFirst = cross(sub(raw[1]!, raw[0]!), sub(raw[2]!, raw[0]!))
    const oriented = dot(crossFirst, n) >= 0 ? raw : [...raw].reverse()
    return oriented
  })

  const inset = kind === 'pyraminx' ? 0.11 : 0.085
  const lift = 0.018

  const stickers: PatternStickerGeom[] = td.stickers.map(s => {
    const raw = parseCoords(s.coords)
    const c = centroid(raw)
    const n = outwardNormal(raw, c)
    const crossFirst = cross(sub(raw[1]!, raw[0]!), sub(raw[2]!, raw[0]!))
    const oriented = dot(crossFirst, n) >= 0 ? raw : [...raw].reverse()
    const vertices = insetAndLift(oriented, c, n, inset, lift)
    const raisedCenter: Vec3Tuple = [c[0] + n[0] * lift, c[1] + n[1] * lift, c[2] + n[2] * lift]
    return {
      id: `${s.orbit}:${s.ord}:${s.ori}`,
      orbit: s.orbit,
      ord: s.ord,
      ori: s.ori,
      solvedColor: tuneColor(s.color),
      vertices,
      center: raisedCenter,
      normal: n,
    }
  })

  const stickerByKey = new Map(stickers.map(s => [s.id, s]))
  const moves = kind === 'pyraminx' ? PYRAMINX_MOVES : SKEWB_MOVES
  const moveByName = new Map<string, { def: PatternMoveDef; sign: 1 | -1 }>()
  for (const def of moves) {
    moveByName.set(def.move, { def, sign: 1 })
    moveByName.set(def.inverse, { def, sign: -1 })
  }

  const orbitNumOri: Record<string, number> =
    kind === 'pyraminx'
      ? { EDGES: 2, CORNERS: 3, CORNERS2: 3 }
      : { CORNERS: 3, CENTERS: 1 }

  const model: PatternPuzzleModel = {
    kind,
    backingFaces,
    stickers,
    stickerByKey,
    moves,
    moveByName,
    orbitNumOri,
  }
  cache.set(kind, model)
  return model
}

export function isStickerInPatternMove(
  model: PatternPuzzleModel,
  moveName: string,
  sticker: PatternStickerGeom,
): boolean {
  const entry = model.moveByName.get(moveName)
  if (!entry) return false
  return entry.def.moved[sticker.orbit]?.has(sticker.ord) ?? false
}

export function stickerColorForPatternState(
  model: PatternPuzzleModel,
  state: CubingPatternState | null,
  sticker: PatternStickerGeom,
): string {
  if (!state) return sticker.solvedColor
  const orbitData = state.patternData[sticker.orbit]
  if (!orbitData) return sticker.solvedColor
  const numOri = model.orbitNumOri[sticker.orbit] ?? 1
  const srcPiece = orbitData.pieces[sticker.ord] ?? sticker.ord
  const oriShift = orbitData.orientation[sticker.ord] ?? 0
  const srcOri = numOri <= 1 ? 0 : (((sticker.ori - oriShift) % numOri) + numOri) % numOri
  const src = model.stickerByKey.get(`${sticker.orbit}:${srcPiece}:${srcOri}`)
  return src?.solvedColor ?? sticker.solvedColor
}

/**
 * Return the clean set of TurnCandidates for hovering or dragging a specific
 * Pyraminx or Skewb sticker.
 *
 * - Pyraminx: tips (`CORNERS2`) turn their tip (`u/r/l/b`); centers (`CORNERS`)
 *   turn their big vertex (`U/R/L/B`); edges (`EDGES`) offer both adjacent big vertices.
 * - Skewb: fixed axis corners offer their single primary axis; other corners/centers
 *   offer up to 2 best-separated axes so the floating gizmo stays uncluttered.
 */
export function patternTurnCandidatesForSticker(
  model: PatternPuzzleModel,
  sticker: PatternStickerGeom,
  project2D: (point: Vec3Tuple) => Vec2Tuple,
): TurnCandidate[] {
  let matchingDefs: PatternMoveDef[]
  if (model.kind === 'pyraminx') {
    if (sticker.orbit === 'CORNERS2') {
      // Tip sticker -> lowercase tip turn only (prevents ambiguous tip vs big turn)
      matchingDefs = model.moves.filter(
        m => m.move === m.move.toLowerCase() && m.moved.CORNERS2?.has(sticker.ord),
      )
    } else {
      // Non-tip corner center or edge -> uppercase big vertex turn(s)
      matchingDefs = model.moves.filter(
        m => m.move === m.move.toUpperCase() && m.moved[sticker.orbit]?.has(sticker.ord),
      )
    }
  } else {
    // Skewb: check which of U, R, L, B move this piece.
    // Axis corners (CORNERS 6=U, 5=R, 4=L, 7=B) prefer their own single axis first.
    const axisCornerPrimary: Record<number, string> = { 6: 'U', 5: 'R', 4: 'L', 7: 'B' }
    if (sticker.orbit === 'CORNERS' && axisCornerPrimary[sticker.ord]) {
      const primary = model.moves.find(m => m.move === axisCornerPrimary[sticker.ord])
      matchingDefs = primary ? [primary] : []
    } else {
      matchingDefs = model.moves.filter(m => m.moved[sticker.orbit]?.has(sticker.ord))
    }
  }

  const raw: TurnCandidate[] = []
  for (const def of matchingDefs) {
    const dir2D = computeScreenTangent(sticker.center, def.axis, def.stepRad, project2D, sticker.normal)
    if (!dir2D) continue
    raw.push({
      move: def.move,
      inverse: def.inverse,
      axis: def.axis,
      stepRad: def.stepRad,
      layerKey: def.move,
      dir2D,
    })
  }

  // Keep at most 2 well-separated axes (<= 4 arrows) per sticker for clean gizmo layout.
  const selected: TurnCandidate[] = []
  for (const cand of raw) {
    const overlaps = selected.some(
      s => Math.abs(s.dir2D[0] * cand.dir2D[0] + s.dir2D[1] * cand.dir2D[1]) > 0.88,
    )
    if (!overlaps) selected.push(cand)
    if (selected.length >= 2) break
  }
  return selected
}
