import { SOLVED_STATE } from './cube'
import { invertMoves } from './puzzles/alg'
import { applyMoves } from './solver-core'

// The first setup preserves three white edges. A single R finishes the cross,
// including its four side colors. The other levels finish with a solved cube.
export const lessons = [
  { setup: "F' D F B D B' R' D R2 D R2".split(' '), moves: ['R'] },
  ...['U', 'F F', "U R'", "R U R' U'", "F R U R' U' F'"].map(sequence => {
    const moves = sequence.split(' ')
    return { setup: invertMoves(moves), moves }
  }),
]

export const initialCube = applyMoves(SOLVED_STATE, lessons[0].setup)

export function linkedLesson(search: string) {
  const value = new URLSearchParams(search).get('lesson')
  if (!value || !/^[1-9]\d*$/.test(value) || Number(value) > lessons.length) return undefined
  return Number(value) - 1
}

// Carry the sender's calendar day, independent of UTC time or the recipient's clock.
export function challengeDay(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-')
}

export function linkedDay(search: string) {
  const day = new URLSearchParams(search).get('day')
  if (!day || !/^20\d\d-\d\d-\d\d$/.test(day)) return undefined
  const date = new Date(day + 'T12:00:00')
  return challengeDay(date) === day ? date : undefined
}

// A stable local-calendar puzzle that only uses faces visible at the start.
export function dailyLesson(today: Date) {
  const day = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000
  const moves: string[] = []
  let n = ((day * 7919) % 1536 + 1536) % 1536
  for (let i = 0; i < 5; i++) {
    const faces = ['R', 'U', 'F'].filter(face => face !== moves.at(-1)?.[0])
    const direction = n % 2 ? "'" : ''
    n = Math.floor(n / 2)
    moves.push(faces[n % faces.length] + direction)
    n = Math.floor(n / faces.length)
  }
  return { setup: invertMoves(moves), moves }
}
