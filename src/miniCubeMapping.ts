import type { Face } from './cube'
import { cube222Adapter } from './puzzles/222'
import type { CubingPatternState } from './puzzles/cubingPattern'

export type MiniVec3 = readonly [number, number, number]

export const MINI_CUBE_CORNER_FACES: readonly (readonly Face[])[] = [
  // cubing.js 2x2 CORNERS orbit order:
  // 0 UFR, 1 URB, 2 UBL, 3 ULF, 4 DRF, 5 DFL, 6 DLB, 7 DBR.
  // The order inside each entry is the sticker order used by cubing.js orientation.
  ['U', 'F', 'R'],
  ['U', 'R', 'B'],
  ['U', 'B', 'L'],
  ['U', 'L', 'F'],
  ['D', 'R', 'F'],
  ['D', 'F', 'L'],
  ['D', 'L', 'B'],
  ['D', 'B', 'R'],
]

export const MINI_CUBE_CORNER_POSITIONS: readonly MiniVec3[] = [
  [1, 1, 1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, 1, 1],
  [1, -1, 1],
  [-1, -1, 1],
  [-1, -1, -1],
  [1, -1, -1],
]

export function miniCubeRotateFaces(faces: readonly Face[], turns: number): Face[] {
  const normalized = ((turns % faces.length) + faces.length) % faces.length
  return faces.map((_, index) => faces[(index + normalized) % faces.length])
}

export function miniCubeStateFingerprint(state: CubingPatternState | null): string {
  if (!state) return 'loading'
  const serialized = JSON.stringify(state.patternData)
  let hash = 0
  for (let i = 0; i < serialized.length; i++) {
    hash = (hash * 31 + serialized.charCodeAt(i)) >>> 0
  }
  return hash.toString(36).toUpperCase().padStart(7, '0')
}

export function miniCubeCornerColorsByPosition(
  state: CubingPatternState | null,
): Partial<Record<Face, Face>>[] {
  const corners = state?.patternData.CORNERS
  return MINI_CUBE_CORNER_FACES.map((positionFaces, position) => {
    const piece = corners?.pieces[position] ?? position
    const orientation = corners?.orientation[position] ?? 0
    const pieceFaces = MINI_CUBE_CORNER_FACES[piece] ?? positionFaces
    const colors = miniCubeRotateFaces(pieceFaces, orientation)
    return Object.fromEntries(positionFaces.map((face, index) => [face, colors[index]])) as Partial<
      Record<Face, Face>
    >
  })
}

export function miniCubeStickersForState(state: CubingPatternState | null): Face[] {
  const corners = state?.patternData.CORNERS
  if (!corners) return MINI_CUBE_CORNER_FACES.flat()

  return corners.pieces.flatMap((piece, position) => {
    const faces =
      MINI_CUBE_CORNER_FACES[piece] ??
      MINI_CUBE_CORNER_FACES[position] ??
      MINI_CUBE_CORNER_FACES[0]
    return miniCubeRotateFaces(faces, corners.orientation[position] ?? 0)
  })
}

export function miniCubeCubieOnMoveFace(face: Face, [x, y, z]: MiniVec3): boolean {
  switch (face) {
    case 'U':
      return y === 1
    case 'D':
      return y === -1
    case 'F':
      return z === 1
    case 'B':
      return z === -1
    case 'L':
      return x === -1
    case 'R':
      return x === 1
  }
}

export function miniCubeTurnAxis(face: Face): 'x' | 'y' | 'z' {
  switch (face) {
    case 'U':
    case 'D':
      return 'y'
    case 'L':
    case 'R':
      return 'x'
    case 'F':
    case 'B':
      return 'z'
  }
}

export function miniCubeTurnAngleRad(face: Face, turns: 1 | -1 | 2): number {
  const sign = face === 'U' || face === 'R' || face === 'F' ? -1 : 1
  return sign * turns * (Math.PI / 2)
}

type FaceletRef = {
  face: Face
  pos: number
}

const FACELET_OFFSETS: Record<Face, number> = {
  U: 0,
  R: 4,
  F: 8,
  D: 12,
  L: 16,
  B: 20,
}

const CORNER_FACELETS: readonly (readonly FaceletRef[])[] = [
  [{ face: 'U', pos: 3 }, { face: 'F', pos: 1 }, { face: 'R', pos: 0 }],
  [{ face: 'U', pos: 1 }, { face: 'R', pos: 1 }, { face: 'B', pos: 0 }],
  [{ face: 'U', pos: 0 }, { face: 'B', pos: 1 }, { face: 'L', pos: 0 }],
  [{ face: 'U', pos: 2 }, { face: 'L', pos: 1 }, { face: 'F', pos: 0 }],
  [{ face: 'D', pos: 1 }, { face: 'R', pos: 2 }, { face: 'F', pos: 3 }],
  [{ face: 'D', pos: 0 }, { face: 'F', pos: 2 }, { face: 'L', pos: 3 }],
  [{ face: 'D', pos: 2 }, { face: 'L', pos: 2 }, { face: 'B', pos: 3 }],
  [{ face: 'D', pos: 3 }, { face: 'B', pos: 2 }, { face: 'R', pos: 3 }],
]

function faceletAt(facelets: string, ref: FaceletRef): Face {
  return facelets[FACELET_OFFSETS[ref.face] + ref.pos] as Face
}

function findCornerPiece(colors: readonly Face[]): { piece: number; orientation: number } | null {
  for (let piece = 0; piece < MINI_CUBE_CORNER_FACES.length; piece++) {
    for (let orientation = 0; orientation < 3; orientation++) {
      const candidate = miniCubeRotateFaces(MINI_CUBE_CORNER_FACES[piece], orientation)
      if (candidate.every((face, index) => face === colors[index])) {
        return { piece, orientation }
      }
    }
  }
  return null
}

export function stateFrom2x2Facelets(
  facelets: string,
): { ok: true; state: CubingPatternState } | { ok: false; reason: string } {
  if (facelets.length !== 24) {
    return { ok: false, reason: `Expected 24 stickers, got ${facelets.length}` }
  }

  const usedPieces = new Set<number>()
  const pieces: number[] = []
  const orientation: number[] = []

  for (let position = 0; position < CORNER_FACELETS.length; position++) {
    const colors = CORNER_FACELETS[position].map((ref) => faceletAt(facelets, ref))
    const corner = findCornerPiece(colors)
    if (!corner) {
      return { ok: false, reason: `Invalid 2x2 corner at position ${position + 1}: ${colors.join('')}` }
    }
    if (usedPieces.has(corner.piece)) {
      return { ok: false, reason: `Duplicate 2x2 corner: ${colors.join('')}` }
    }
    usedPieces.add(corner.piece)
    pieces.push(corner.piece)
    orientation.push(corner.orientation)
  }

  const twistSum = orientation.reduce((sum, value) => sum + value, 0)
  if (twistSum % 3 !== 0) {
    return { ok: false, reason: 'Unreachable 2x2 cube state: corner twist parity is invalid' }
  }

  const solvedState = cube222Adapter.solvedState()
  return {
    ok: true,
    state: {
      puzzleId: '222',
      patternData: {
        ...solvedState.patternData,
        CORNERS: {
          pieces,
          orientation,
        },
      },
    },
  }
}
