import { SOLVED_STATE } from './cube'
import { invertMove, invertMoves } from './puzzles/alg'
import { applyMoves } from './solver-core'
import { cubeThemes, type CubeTheme } from './themes'

export type Pattern = {
  id: string
  /** Recreate the goal on a solved physical cube. */
  formula: string[]
  /** One shortest path from start to goal, never part of a relay code. */
  moves: string[]
  goal: string
  start: string
}

function pattern(id: string, formula: string, solution: string): Pattern {
  const goal = applyMoves(SOLVED_STATE, formula)
  const moves = solution.split(' ')
  return { id, formula: formula.split(' '), moves, goal, start: applyMoves(goal, invertMoves(moves)) }
}

// Keep this ordering stable for previously shared games. The final checker
// also allows a second six-turn solution starting with R instead of F.
export const patterns: Pattern[] = [
  pattern('stripes', 'R2 L2', 'R'),
  pattern('spots', "U D' R L' F B' U D'", "U R'"),
  pattern('diagonal', "D2 B2 D' U' R2 D U F2 U2 L' R' U2 L' R'", "F R2 U'"),
  pattern('cross', "F2 L2 D F2 D2 L2 U B2 F2 D' B2 U2 R2 U' B' L2 R2 D2 U2 F'", "R U R' U'"),
  pattern('cube', "F L F U' R U F2 L2 U' L' B D' B' L2 U", "F' R U R' U2"),
  pattern('checker', 'R2 L2 U2 D2 F2 B2', "F R F' U' R U"),
]

export type Relay = {
  level: number
  theme: CubeTheme
  players: number
  moves: string[]
}

const turns = ['R', "R'", 'R2', 'U', "U'", 'U2', 'F', "F'", 'F2']
const maxPlayers = 4

// Every pattern starts exactly its turn budget away from the goal, so a
// successful history followed by more moves also exceeds that budget.
function valid(r: Relay) {
  return r != null && Number.isInteger(r.level) && r.level >= 0 && r.level < patterns.length
    && Number.isInteger(r.players) && r.players >= 1 && r.players <= maxPlayers
    && cubeThemes.includes(r.theme)
    && Array.isArray(r.moves) && r.moves.length <= patterns[r.level].moves.length
    && [...r.moves].every(move => turns.includes(move))
}

export function partyState(r: Relay): string {
  if (!valid(r)) throw new RangeError('Invalid relay')
  return applyMoves(patterns[r.level].start, r.moves)
}

// Completed cards celebrate the original score but invite a fresh attempt.
// An unfinished game (including a mistake) must still be undoable.
export function invitationFor(game: Relay): Relay {
  return partyState(game) === patterns[game.level].goal ? { ...game, moves: [] } : game
}

// Each entry is the first turn away from the start, or the next turn toward
// the goal if expanding in reverse. Each frontier has at most three layers.
function nearby(origin: string, depth: number, reverse: boolean) {
  const seen = new Map<string, string | null>([[origin, null]])
  let layer = [origin]
  for (let i = 0; i < depth; i++) {
    const next: string[] = []
    for (const current of layer) {
      for (const turn of turns) {
        const state = applyMoves(current, turn)
        if (seen.has(state)) continue
        seen.set(state, reverse ? invertMove(turn) : seen.get(current) ?? turn)
        next.push(state)
      }
    }
    layer = next
  }
  return seen
}

export function nextMove(r: Relay): string | null {
  if (!valid(r)) return null
  const { moves, goal } = patterns[r.level]
  const left = moves.length - r.moves.length
  if (!left) return null
  if (r.moves.every((move, i) => moves[i] === move)) return moves[r.moves.length]
  const state = partyState(r)
  if (state === goal) return null
  const forward = nearby(state, Math.floor(left / 2), false)
  const backward = nearby(goal, Math.ceil(left / 2), true)
  for (const [middle, first] of forward) {
    if (backward.has(middle)) return first ?? backward.get(middle)!
  }
  return null
}

// A relay needs 120 combinations of level, theme and player count. Encode
// the played turns as decimal digits 1–9, leaving 0 for an empty history.
// A 31-character alphabet avoids 0/O and 1/I/L. The weighted check digit
// catches every single-character substitution and transposition.
const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const perLevel = cubeThemes.length * maxPlayers
const headers = patterns.length * perLevel

function checkDigit(body: string) {
  let sum = 0
  for (let i = 0; i < body.length; i++) sum += (i + 1) * alphabet.indexOf(body[i])
  return alphabet[sum % alphabet.length]
}

export function encodeRelay(r: Relay): string {
  if (!valid(r)) throw new RangeError('Invalid relay')
  const history = r.moves.reduce((n, move) => n * 10 + turns.indexOf(move) + 1, 0)
  const header = r.level * perLevel + cubeThemes.indexOf(r.theme) * maxPlayers + r.players - 1
  let value = history * headers + header
  let body = ''
  do {
    body = alphabet[value % alphabet.length] + body
    value = Math.floor(value / alphabet.length)
  } while (value || body.length < 2)
  return body + checkDigit(body)
}

export function decodeRelay(code: string): Relay | null {
  if (typeof code !== 'string' || code.length > 24 || /[^a-zA-Z0-9\s-]/.test(code)) return null
  const text = code.toUpperCase().replace(/[\s-]/g, '')
  if (text.length < 3 || text.length > 7) return null
  const body = text.slice(0, -1)
  if (body.at(0) === alphabet[0] && body.length > 2) return null
  if (checkDigit(body) !== text.at(-1)) return null
  let value = 0
  for (const char of body) {
    const digit = alphabet.indexOf(char)
    if (digit < 0) return null
    value = value * alphabet.length + digit
  }
  const header = value % headers
  const history = Math.floor(value / headers)
  const r: Relay = {
    level: Math.floor(header / perLevel),
    theme: cubeThemes[Math.floor(header / maxPlayers) % cubeThemes.length],
    players: header % maxPlayers + 1,
    moves: history ? Array.from(String(history), digit => turns[Number(digit) - 1]) : [],
  }
  return valid(r) ? r : null
}
