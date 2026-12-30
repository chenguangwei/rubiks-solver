import type { Face } from './cube'
import { patterns } from './party'
import { invertMove, invertMoves } from './puzzles/alg'
import { applyMoves } from './solver-core'

export const ROUNDS = 4
const goals = [5, 3, 1]
const paths = [
  "R U R' U'", "R U F U'", "R U F R'", "F U' R F'", "R' U' R U",
  "U' R F' U", "U R' F U", "U R' U R", "R F' U R",
]
export const variations = goals.length * paths.length

export type BlindRun = {
  seed: number
  picks: number[]
  waiting: boolean
}

export function newBlind(previous?: number): BlindRun {
  const seed = Math.floor(Math.random() * 10000)
  return { seed: seed === previous ? (seed + 1) % 10000 : seed, picks: [], waiting: false }
}

// The observer sees the next position, the pilot sees the current position.
// Both clues must be visible and distinguish the two possible directions.
export function blindPuzzle(seed: number) {
  const family = seed % goals.length
  const pattern = goals[family]
  const goal = patterns[pattern].goal
  const moves = paths[Math.floor(seed / goals.length) % paths.length].split(' ')
  let state = applyMoves(goal, invertMoves(moves))
  const rounds = moves.map((move, round) => {
    const before = state
    state = applyMoves(before, move)
    const miss = applyMoves(before, invertMove(move))
    const options = new Map<Face, number>()
    // Indices 0..26 are the visible U, R and F faces in the default view.
    for (let i = 0; i < 27; i++) {
      const tile = (seed + round * 7 + i) % 27
      const color = state[tile] as Face
      if (color !== before[tile] && color !== miss[tile] && miss[tile] !== before[tile]) options.set(color, tile)
    }
    const clues = [...options].slice(0, 2).map(([color, tile]) => ({ color, tile }))
    return { move, before, after: state, miss, clues }
  })
  return { family, rounds, goal }
}

// A short snapshot. The leading binary 1 retains leading zero picks. The
// lowest bit keeps an unopened clue distinct from the same completed turn.
export function blindCode({ seed, picks, waiting }: BlindRun) {
  const stage = Number.parseInt('1' + picks.join(''), 2) * 2 + Number(waiting)
  const body = String(seed).padStart(4, '0') + String(stage).padStart(2, '0')
  return 'S' + body.slice(0, 4) + '-' + body.slice(4) + String(Number(body) % 97).padStart(2, '0')
}

export function readBlind(input: string): BlindRun | null {
  const text = input.trim().replace(/^https?:\/\/[^#]+#blind=/i, '').replace(/[-\s]/g, '').toUpperCase()
  if (!/^S\d{8}$/.test(text)) return null
  const seed = Number(text.slice(1, 5))
  const stage = Number(text.slice(5, 7))
  if (stage < 2 || stage === 3 || stage > 63 || Number(text.slice(1, 7)) % 97 !== Number(text.slice(7))) return null
  const picks = (stage >> 1).toString(2).slice(1).split('').map(Number)
  return { seed, picks, waiting: stage % 2 === 1 }
}
