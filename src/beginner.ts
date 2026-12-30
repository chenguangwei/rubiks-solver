import { CENTER_INDICES, FACES, SOLVED_STATE, type Face } from './cube'
import { STICKERS_BY_CUBIE } from './cubies'
import { applyMoves, isReachableState, UnsolvableCubeError } from './solver-core'

export type BeginnerKind =
  | 'petal' | 'cross' | 'freeCorner' | 'corner' | 'freeMiddle' | 'middle'
  | 'orientEdges' | 'alignEdges' | 'placeCorners' | 'twistCorners' | 'align'

export type BeginnerGroup = {
  kind: BeginnerKind
  moves: string[]
  /** Colors of the piece to find before starting. Empty for a whole-layer task. */
  target: Face[]
}

export type BeginnerStage = {
  groups: BeginnerGroup[]
  moves: string[]
  /** Exact cube at the checkpoint, also for an already completed stage. */
  state: string
}

// Keep white up and green in front. Vary the faces in a familiar algorithm
// instead of silently rotating the learner's entire cube between steps.
const sides: Face[] = ['F', 'R', 'B', 'L']
function rotate(move: string, turns: number) {
  const side = sides.indexOf(move[0] as Face)
  return side < 0 ? move : sides[(side + turns) % 4] + move.slice(1)
}

type Slot = { faces: Face[]; indices: number[] }
function ring(name: string): Slot[] {
  return sides.map((_, turn) => {
    const faces = [...name].map(face => rotate(face, turn) as Face)
    const stickers = Object.values(STICKERS_BY_CUBIE).find(piece =>
      piece.length === faces.length && piece.every(sticker => faces.includes(sticker.face)))!
    return { faces, indices: faces.map(face => stickers.find(s => s.face === face)!.index) }
  })
}

const whiteEdges = ring('UF')
const whiteCorners = ring('UFR')
const middle = ring('FR')
const yellowEdges = ring('DF')
const yellowCorners = ring('DFR')
const colors = (state: string, slot: Slot) => slot.indices.map(i => state[i] as Face)
const solved = (state: string, slot: Slot) => slot.indices.every((i, j) => state[i] === slot.faces[j])
const placed = (state: string, slot: Slot) => slot.indices.every(i => slot.faces.includes(state[i] as Face))
const petals = (state: string) => yellowEdges.filter(s => state[s.indices[0]] === 'U')

const goals = [
  (state: string) => whiteEdges.every(s => solved(state, s)),
  (state: string) => whiteCorners.every(s => solved(state, s)),
  (state: string) => middle.every(s => solved(state, s)),
  (state: string) => yellowEdges.every(s => state[s.indices[0]] === 'D'),
  (state: string) => yellowEdges.every(s => solved(state, s)),
  (state: string) => yellowCorners.every(s => placed(state, s)),
  (state: string) => state === SOLVED_STATE,
]

/** Cumulative goals, numbered 0–6. A white face with mismatched sides fails. */
export function stageSolved(state: string, index: number) {
  return Number.isInteger(index) && index >= 0 && index < goals.length
    && FACES.every(face => state[CENTER_INDICES[face]] === face)
    && goals.slice(0, index + 1).every(check => check(state))
}

const bottomTurns = [['D'], ["D'"], ['D2']]
function variants(...formulas: string[]) {
  return formulas.flatMap(formula => sides.map((_, turn) =>
    formula.split(' ').map(move => rotate(move, turn))))
}

function withSetup(formulas: string[][]) {
  return [[], ...bottomTurns].flatMap(setup => formulas.map(moves =>
    [...setup, ...moves])).sort((a, b) => a.length - b.length)
}

// A white sticker facing sideways on the top or bottom edge takes two
// quarter-turns with a D adjustment to keep the destination clear.
const daisyMoves = withSetup(variants('F2', 'F', "F'", "F D R'", "F D' L"))
const flipMoves = withSetup(variants('F2'))
const singleTurns = [...variants('F', "F'", 'F2'), ['U'], ["U'"], ['U2']]
const cornerMoves = variants("R' D' R", "F D F'", "R' D2 R D R' D' R")
const middleMoves = variants("D' R' D R D F D' F'", "D F D' F' D' R' D R")

// Each last-layer algorithm preserves all earlier checkpoints. The only
// positions we need to distinguish are 8 edge orientations, 24 edge orders
// or 12 corner orders. Search for the fewest repetitions of these formulas.
const lastLayer = [
  {
    kind: 'orientEdges',
    formulas: variants("F L D L' D' F'"),
    signature: (state: string) => yellowEdges.map(s => Number(state[s.indices[0]] === 'D')).join(''),
  },
  {
    kind: 'alignEdges',
    formulas: [...bottomTurns, ...variants("L D L' D L D2 L' D")],
    signature: (state: string) => yellowEdges.map(s => state[s.indices[1]]).join(''),
  },
  {
    kind: 'placeCorners',
    formulas: variants("D F D' B' D F' D' B"),
    signature: (state: string) => yellowCorners.map(s => colors(state, s).sort().join('')).join(''),
  },
] as const

function lastLayerRoute(start: string, phase: number) {
  const { signature, formulas } = lastLayer[phase]
  const queue = [{ state: start, path: [] as string[][] }]
  const known = new Set([signature(start)])
  for (const { state, path } of queue) {
    if (goals[phase + 3](state)) return path
    for (const formula of formulas) {
      const next = applyMoves(state, formula)
      const key = signature(next)
      if (known.has(key)) continue
      known.add(key)
      queue.push({ state: next, path: [...path, formula] })
    }
  }
  throw new Error('No beginner formula reaches the last-layer goal')
}

/** Generate a human layer-by-layer route without initializing the fast solver. */
export function beginnerPlan(initial: string): BeginnerStage[] {
  if (!FACES.every(face => initial[CENTER_INDICES[face]] === face) || !isReachableState(initial)) {
    throw new UnsolvableCubeError()
  }
  let state = initial
  const stages: BeginnerStage[] = []
  let groups: BeginnerGroup[] = []
  function add(kind: BeginnerKind, moves: string[], target: Face[] = []) {
    state = applyMoves(state, moves)
    groups.push({ kind, moves: [...moves], target: [...target] })
  }
  function checkpoint() {
    if (!stageSolved(state, stages.length)) throw new Error('Beginner checkpoint failed')
    stages.push({ groups, moves: groups.flatMap(group => group.moves), state })
    groups = []
  }

  // Avoid dismantling a cross when one turn is enough to restore it.
  if (!goals[0](state)) {
    const direct = singleTurns.find(turn => goals[0](applyMoves(state, turn)))
    if (direct) add('cross', direct, whiteEdges.find(slot => !solved(state, slot))!.faces)
  }
  if (!goals[0](state)) {
    while (petals(state).length < 4) {
      const before = petals(state).map(slot => state[slot.indices[1]])
      const moves = daisyMoves.find(candidate => petals(applyMoves(state, candidate)).length > before.length)!
      const next = applyMoves(state, moves)
      const added = petals(next).find(slot => !before.includes(next[slot.indices[1]]))!
      add('petal', moves, colors(next, added))
    }
    while (!goals[0](state)) {
      const moves = flipMoves.find(candidate => {
        const slot = whiteEdges[sides.indexOf(candidate.at(-1)![0] as Face)]
        return !solved(state, slot) && solved(applyMoves(state, candidate), slot)
      })!
      add('cross', moves, ['U', moves.at(-1)![0] as Face])
    }
  }
  checkpoint()

  // Both insertion methods act on exactly one destination in the target
  // layer. If no suitable piece is below, eject one from an incorrect slot.
  function insertLayer(slots: Slot[], formulas: string[][], kind: 'corner' | 'middle') {
    const choices = withSetup(formulas)
    while (slots.some(slot => !solved(state, slot))) {
      const open = slots.filter(slot => !solved(state, slot))
      const moves = choices.find(candidate => {
        const next = applyMoves(state, candidate)
        return open.some(slot => solved(next, slot))
      })
      if (moves) {
        const next = applyMoves(state, moves)
        const target = open.find(slot => solved(next, slot))!
        add(kind, moves, target.faces)
      } else {
        const eject = formulas[slots.indexOf(open[0])]
        add(kind === 'corner' ? 'freeCorner' : 'freeMiddle', eject, colors(state, open[0]))
      }
    }
    checkpoint()
  }
  insertLayer(whiteCorners, cornerMoves, 'corner')
  insertLayer(middle, middleMoves, 'middle')

  for (const [phase, { kind }] of lastLayer.entries()) {
    for (const moves of lastLayerRoute(state, phase)) {
      const anchor = kind === 'placeCorners' && yellowCorners.find(slot =>
        placed(state, slot) && placed(applyMoves(state, moves), slot))
      add(kind, moves, anchor ? anchor.faces : [])
    }
    checkpoint()
  }

  // Twist only at the lower front-right. After each PAIR of triggers the
  // same corner is back in its slot. The temporarily disturbed layers are
  // restored once the total twist is a multiple of three.
  const working = yellowCorners[0]
  for (let i = 0; i < 4 && state !== SOLVED_STATE; i++) {
    if (i > 0) add('align', ['D'])
    for (let pair = 0; pair < 2 && state[working.indices[0]] !== 'D'; pair++) {
      add('twistCorners', "R U R' U' R U R' U'".split(' '), colors(state, working))
    }
  }
  if (state !== SOLVED_STATE) add('align', ['D'])
  checkpoint()
  return stages
}
