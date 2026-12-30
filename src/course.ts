import { beginnerPlan, stageSolved, type BeginnerGroup } from './beginner'
import { CENTER_INDICES, FACES, SOLVED_STATE, type Face } from './cube'
import { STICKERS_BY_CUBIE } from './cubies'
import { parseMove } from './moves'
import { isReachableState } from './solver-core'

export const COURSE_SAVE = 'rubiks-solver:course-v1'
export const STAGES = 7
// All seven goals require work, without an edge or corner extraction on this first run.
export const FIRST_SCRAMBLE = "R' F2 R U2 F2 U2 R2 U2 R2 D".split(' ')
export type Run = {
  // -1 = setting up a physical cube, 0..6 = solving, 7 = finished.
  stage: number
  origin: string
  moves: string[]
  setup: string[]
  // Guided play starts from the most recent switch back from free practice.
  anchor: number
  physical: boolean
  solo: boolean
  assisted: boolean
}

export function isCourseCube(state: string) {
  return FACES.every(f => state[CENTER_INDICES[f]] === f) && isReachableState(state)
}

export function scrambleMoves(): string[] {
  const result: string[] = []
  const pairs = ['UD', 'RL', 'FB']
  let axis = -1
  for (let i = 0; i < 16; i++) {
    axis = axis === -1 ? Math.floor(Math.random() * 3) : (axis + 1 + Math.floor(Math.random() * 2)) % 3
    result.push(pairs[axis][Math.floor(Math.random() * 2)] + ['', "'", '2'][Math.floor(Math.random() * 3)])
  }
  return result
}

export function startCourse(origin: string, physical: boolean, solo = false): Run {
  const first = Array.from({ length: STAGES }, (_, i) => i).find(i => !stageSolved(origin, i))
  return {
    origin, stage: first ?? STAGES, physical, solo, assisted: false,
    setup: [], moves: [], anchor: 0,
  }
}

export function setupCourse(setup: string[], physical: boolean, solo = false): Run {
  return { ...startCourse(SOLVED_STATE, physical, solo), setup, stage: -1 }
}

export function readCourse(): Run | null {
  try {
    const run: Run = JSON.parse(localStorage.getItem(COURSE_SAVE) || 'null')
    if (!run || typeof run.origin !== 'string' || !isCourseCube(run.origin)
      || !Number.isInteger(run.stage) || run.stage < -1 || run.stage > STAGES
      || ![run.solo, run.physical, run.assisted].every(v => typeof v === 'boolean')
      || ![run.moves, run.setup].every(list => Array.isArray(list)
        && list.every(m => typeof m === 'string' && parseMove(m)))
      || !Number.isInteger(run.anchor) || run.anchor < 0 || run.anchor > run.moves.length
      || (run.stage === -1 && (!run.setup.length || run.moves.join(' ') !== run.setup.slice(0, run.moves.length).join(' ')))
      || (run.stage === STAGES && (run.origin !== SOLVED_STATE || run.moves.length > 0))) return null
    if (run.stage >= 0 && run.stage < STAGES && !run.solo) {
      const expected = guideGroups(run.origin, run.stage).flatMap(group => group.moves)
      const guidedMoves = run.moves.slice(run.anchor)
      if (guidedMoves.length > expected.length || guidedMoves.some((move, i) => move !== expected[i])) return null
    }
    return run
  } catch {
    return null
  }
}

export function saveCourse(run: Run | null) {
  try {
    if (run) localStorage.setItem(COURSE_SAVE, JSON.stringify(run))
    else localStorage.removeItem(COURSE_SAVE)
  } catch { /* The player can keep going in memory if storage is disabled. */ }
}

// If the player disturbed an earlier layer in free play, repair it first.
export function guideGroups(origin: string, stage: number): BeginnerGroup[] {
  return beginnerPlan(origin).slice(0, stage + 1).flatMap(part => part.groups)
}

export function currentGroup(groups: BeginnerGroup[], offset: number) {
  for (const [index, group] of groups.entries()) {
    if (offset < group.moves.length) return { group, index, offset }
    offset -= group.moves.length
  }
}

export function locatePiece(state: string, colors: Face[]) {
  if (!colors.length) return []
  const piece = Object.values(STICKERS_BY_CUBIE).find(stickers =>
    stickers.length === colors.length && colors.every(c => stickers.some(p => state[p.index] === c)))
  return piece?.map(p => p.index) ?? []
}
