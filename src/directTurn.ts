import { FACES, type Face } from './cube'
import type { Language } from './i18n'
import { EXTRA_LOCALES } from './locales'

const DIRECT_HINTS: Record<Language, string> = {
  zh: '悬停贴纸点箭头，或直接滑动魔方转动',
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].directHint,
  en: 'Hover a tile for arrows, or swipe directly on the puzzle',
  ja: 'マスに重ねて矢印を押すか、そのままスライド',
  ko: '칸에 올려 화살표를 누르거나 직접 밀어 돌리세요',
  ru: EXTRA_LOCALES.ru.directHint,
  es: EXTRA_LOCALES.es.directHint,
  pt: EXTRA_LOCALES.pt.directHint,
  de: EXTRA_LOCALES.de.directHint,
  fr: 'Survole une case pour les flèches ou glisse directement',
}

export function directOperationHint(language: Language): string {
  return DIRECT_HINTS[language]
}

export type Vec3Tuple = readonly [number, number, number]
export type Vec2Tuple = readonly [number, number]

export type TurnCandidate = {
  /** Move executed when dragging in +dir2D (e.g. "R", "Rw", "U", "u"). */
  move: string
  /** Opposite move executed when dragging in -dir2D (e.g. "R'", "Rw'", "U'", "u'"). */
  inverse: string
  /** Unit 3D rotation axis in puzzle-local coordinates. */
  axis: Vec3Tuple
  /** Signed angle (radians) for `move` around `axis` (right-hand rule). */
  stepRad: number
  /** Layer key used for highlighting all pieces that move together. */
  layerKey: string
  /** Projected unit 2D screen direction (+X right, +Y down) for `move`. */
  dir2D: Vec2Tuple
}

export type FloatingArrow = {
  move: string
  layerKey: string
  x: number
  y: number
  /** Angle in degrees for rotating an arrow icon pointing right (0° = right, -90° = up, 90° = down). */
  angleDeg: number
  /** Short badge label shown inside/beside the floating handle. */
  label: string
}

export type DragMatch = {
  candidate: TurnCandidate
  /** Signed pixel displacement along `candidate.dir2D`. */
  projectionPx: number
  /** Cosine similarity in [0, 1]. */
  alignment: number
}

export type ReleaseDecision = {
  /** Move to commit, or null if the drag should spring back and cancel. */
  move: string | null
  /** Target rotation angle (radians) around `candidate.axis`. */
  targetAngle: number
}

const OPPOSITE_FACE: Record<Face, Face> = {
  U: 'D',
  D: 'U',
  R: 'L',
  L: 'R',
  F: 'B',
  B: 'F',
}

export const FACE_AXES: Record<Face, Vec3Tuple> = {
  U: [0, 1, 0],
  D: [0, 1, 0],
  R: [1, 0, 0],
  L: [1, 0, 0],
  F: [0, 0, 1],
  B: [0, 0, 1],
}

export function faceStepRad(face: Face): number {
  return face === 'U' || face === 'R' || face === 'F' ? -Math.PI / 2 : Math.PI / 2
}

function cross(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function dot3(a: Vec3Tuple, b: Vec3Tuple): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function normalize3(v: Vec3Tuple): Vec3Tuple | null {
  const len = Math.hypot(v[0], v[1], v[2])
  if (len < 1e-6) return null
  return [v[0] / len, v[1] / len, v[2] / len]
}

/**
 * Compute the 2D screen-space unit tangent vector (+X right, +Y down) for a
 * sticker at `point3D` undergoing rotation `stepRad` about `axis3D`.
 *
 * Uses instantaneous angular velocity ω = sign(stepRad) · normalize(axis3D)
 * and linear tangent T = ω × point3D. When `normal3D` is provided, projects T
 * onto the sticker plane (`T - (T · N) N`) so arrows and drag axes stay flush
 * with the sticker surface even on tilted perspective corners.
 */
export function computeScreenTangent(
  point3D: Vec3Tuple,
  axis3D: Vec3Tuple,
  stepRad: number,
  project2D: (point: Vec3Tuple) => Vec2Tuple,
  normal3D?: Vec3Tuple,
): Vec2Tuple | null {
  const unitAxis = normalize3(axis3D)
  if (!unitAxis || Math.abs(stepRad) < 1e-6) return null
  const sign = Math.sign(stepRad)
  const omega: Vec3Tuple = [unitAxis[0] * sign, unitAxis[1] * sign, unitAxis[2] * sign]
  let rawTangent = cross(omega, point3D)
  if (normal3D) {
    const unitNormal = normalize3(normal3D)
    if (unitNormal) {
      const normalComp = dot3(rawTangent, unitNormal)
      const projected: Vec3Tuple = [
        rawTangent[0] - normalComp * unitNormal[0],
        rawTangent[1] - normalComp * unitNormal[1],
        rawTangent[2] - normalComp * unitNormal[2],
      ]
      if (Math.hypot(projected[0], projected[1], projected[2]) > 1e-5) {
        rawTangent = projected
      }
    }
  }
  const tangent = normalize3(rawTangent)
  if (!tangent) return null

  const eps = 0.25
  const p0 = project2D(point3D)
  const p1 = project2D([
    point3D[0] + tangent[0] * eps,
    point3D[1] + tangent[1] * eps,
    point3D[2] + tangent[2] * eps,
  ])
  const dx = p1[0] - p0[0]
  const dy = p1[1] - p0[1]
  const len = Math.hypot(dx, dy)
  if (len < 1e-4) return null
  return [dx / len, dy / len]
}

export type NxNLayerMoveSpec = {
  move: string
  inverse: string
  face: Face
  wide: boolean
  axis: Vec3Tuple
  stepRad: number
  layerKey: string
}

/**
 * Determine which orthogonal layer turns a sticker at cubie coordinate `coord`
 * on `face` participates in for an N×N cube (N = 2, 3, 4, 5).
 *
 * - For 2×2: coords are in {-1, 1} -> outer layers U/D/R/L/F/B.
 * - For 3×3: coords are in {-1, 0, 1} -> outer layers U/D/R/L/F/B; center 0 has none.
 * - For 4×4: coords are in {-3, -1, 1, 3} -> ±3 = outer single layer, ±1 = 2-layer wide (Uw/Rw/...).
 * - For 5×5: coords are in {-4, -2, 0, 2, 4} -> ±4 = outer single, ±2 = wide, 0 = center (none).
 */
export function nxnLayerMovesForSticker(
  size: 2 | 3 | 4 | 5,
  coord: Vec3Tuple,
  face: Face,
): NxNLayerMoveSpec[] {
  const outer = size === 2 || size === 3 ? 1 : size === 4 ? 3 : 4
  const inner = size === 4 ? 1 : size === 5 ? 2 : null
  const [x, y, z] = coord
  const out: NxNLayerMoveSpec[] = []

  for (const candidateFace of FACES) {
    if (candidateFace === face || candidateFace === OPPOSITE_FACE[face]) continue
    const value =
      candidateFace === 'R' || candidateFace === 'L'
        ? x
        : candidateFace === 'U' || candidateFace === 'D'
          ? y
          : z
    const positiveSide = candidateFace === 'R' || candidateFace === 'U' || candidateFace === 'F'
    const targetOuter = positiveSide ? outer : -outer
    const targetInner = inner !== null ? (positiveSide ? inner : -inner) : null

    let wide: boolean | null = null
    if (value === targetOuter) wide = false
    else if (targetInner !== null && value === targetInner) wide = true
    if (wide === null) continue

    const move = wide ? `${candidateFace}w` : candidateFace
    out.push({
      move,
      inverse: `${move}'`,
      face: candidateFace,
      wide,
      axis: FACE_AXES[candidateFace],
      stepRad: faceStepRad(candidateFace),
      layerKey: move,
    })
  }
  return out
}

const FACE_OUTWARD_NORMALS: Record<Face, Vec3Tuple> = {
  U: [0, 1, 0],
  D: [0, -1, 0],
  R: [1, 0, 0],
  L: [-1, 0, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
}

/**
 * Project all valid layer turns for an NxN sticker into screen-space TurnCandidates.
 */
export function nxnTurnCandidates(
  size: 2 | 3 | 4 | 5,
  coord: Vec3Tuple,
  face: Face,
  surfacePoint3D: Vec3Tuple,
  project2D: (point: Vec3Tuple) => Vec2Tuple,
): TurnCandidate[] {
  const specs = nxnLayerMovesForSticker(size, coord, face)
  const normal = FACE_OUTWARD_NORMALS[face]
  const candidates: TurnCandidate[] = []
  for (const spec of specs) {
    const dir2D = computeScreenTangent(surfacePoint3D, spec.axis, spec.stepRad, project2D, normal)
    if (!dir2D) continue
    candidates.push({
      move: spec.move,
      inverse: spec.inverse,
      axis: spec.axis,
      stepRad: spec.stepRad,
      layerKey: spec.layerKey,
      dir2D,
    })
  }
  return candidates
}

/**
 * Select the turn candidate best aligned with a pointer displacement (dx, dy).
 */
export function matchDragOption(
  dx: number,
  dy: number,
  candidates: readonly TurnCandidate[],
  minAlignment = 0.62,
): DragMatch | null {
  const dist = Math.hypot(dx, dy)
  if (dist < 1e-4) return null

  let best: DragMatch | null = null
  for (const candidate of candidates) {
    const projectionPx = dx * candidate.dir2D[0] + dy * candidate.dir2D[1]
    const alignment = Math.abs(projectionPx) / dist
    if (alignment >= minAlignment && (!best || alignment > best.alignment)) {
      best = { candidate, projectionPx, alignment }
    }
  }
  return best
}

/**
 * Progressive resistance beyond one full turn step (Apple rubber-band curve).
 */
export function rubberbandAngle(rawAngle: number, stepRad: number, constant = 0.35): number {
  const limit = Math.abs(stepRad)
  if (limit < 1e-6) return 0
  const abs = Math.abs(rawAngle)
  if (abs <= limit) return rawAngle
  const overshoot = abs - limit
  const damped = (overshoot * limit * constant) / (limit + constant * overshoot)
  return Math.sign(rawAngle) * (limit + damped)
}

/**
 * Velocity sample ring helper for smooth flick projection at pointer release.
 */
export type VelocitySample = { timeMs: number; angle: number }

export function estimateAngularVelocity(samples: readonly VelocitySample[]): number {
  if (samples.length < 2) return 0
  const newest = samples[samples.length - 1]!
  // Look back up to 70ms for a clean, low-noise release velocity.
  let anchor = samples[0]!
  for (let i = samples.length - 2; i >= 0; i--) {
    anchor = samples[i]!
    if (newest.timeMs - anchor.timeMs >= 40) break
  }
  const dtSec = (newest.timeMs - anchor.timeMs) / 1000
  if (dtSec <= 0.002) return 0
  return (newest.angle - anchor.angle) / dtSec
}

/**
 * Apple exponential-decay momentum projection at pointer release to decide
 * whether a live drag commits a move or springs back to 0°.
 */
export function projectReleaseAngle(
  currentAngle: number,
  velocityRadPerSec: number,
  candidate: TurnCandidate,
  decelerationRate = 0.992,
): ReleaseDecision {
  const stepRad = candidate.stepRad
  if (Math.abs(stepRad) < 1e-6) return { move: null, targetAngle: 0 }

  const projected =
    currentAngle + (velocityRadPerSec / 1000) * (decelerationRate / (1 - decelerationRate))
  const rawProgress = currentAngle / stepRad
  const projectedProgress = projected / stepRad

  if (Math.abs(projectedProgress) >= 0.35) {
    const sign = Math.sign(projectedProgress)
    return {
      move: sign > 0 ? candidate.move : candidate.inverse,
      targetAngle: sign * stepRad,
    }
  }
  if (Math.abs(rawProgress) >= 0.42) {
    const sign = Math.sign(rawProgress)
    return {
      move: sign > 0 ? candidate.move : candidate.inverse,
      targetAngle: sign * stepRad,
    }
  }
  return { move: null, targetAngle: 0 }
}

/**
 * Build screen-positioned floating directional arrows around a hovered/tapped
 * sticker anchor, clamped safely inside the stage viewport bounds.
 */
export function buildFloatingArrows(
  anchorX: number,
  anchorY: number,
  candidates: readonly TurnCandidate[],
  radiusPx: number,
  bounds?: { width: number; height: number; padding?: number },
): FloatingArrow[] {
  const pad = bounds?.padding ?? 24
  const clamp = (x: number, y: number): Vec2Tuple => {
    if (!bounds || bounds.width <= pad * 2 || bounds.height <= pad * 2) return [x, y]
    return [
      Math.max(pad, Math.min(bounds.width - pad, x)),
      Math.max(pad, Math.min(bounds.height - pad, y)),
    ]
  }

  const arrows: FloatingArrow[] = []
  for (const c of candidates) {
    const [dx, dy] = c.dir2D
    const [px, py] = clamp(anchorX + dx * radiusPx, anchorY + dy * radiusPx)
    const [nx, ny] = clamp(anchorX - dx * radiusPx, anchorY - dy * radiusPx)
    arrows.push(
      {
        move: c.move,
        layerKey: c.layerKey,
        x: px,
        y: py,
        angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
        label: c.move,
      },
      {
        move: c.inverse,
        layerKey: c.layerKey,
        x: nx,
        y: ny,
        angleDeg: (Math.atan2(-dy, -dx) * 180) / Math.PI,
        label: c.inverse,
      },
    )
  }
  return arrows
}
