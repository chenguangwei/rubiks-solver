import { appPath } from './appPath'
import { patterns } from './party'
import { invertMoves } from './puzzles/alg'
import { applyMoves } from './solver-core'

export const lampColors = ['#ed392b', '#ff9614', '#00ab88', '#2886ec', '#bf43b8']
export const lampCount = 12
export const lampSave = 'rubiks-solver:lantern-v1'

export type Festival = {
  players: number
  /** A pigment per finished lamp, in lighting order. */
  lights: number[]
  color: number
  /** Correct turns already made on the next lamp. */
  step: number
}

export function newFestival(players = 2): Festival {
  return { players, lights: [], color: 0, step: 0 }
}

export const rounds = [
  'R', "U'", 'F', "R'",
  "F U'", 'U R', "R' F", "U' F'",
  "F R U'", "U' F R", "R' U F'", "F' U' R'",
].map((algorithm, i) => {
  const moves = algorithm.split(' ')
  const level = i % patterns.length
  const goal = patterns[level].goal
  return { level, moves, goal, start: applyMoves(goal, invertMoves(moves)) }
})

export function playerFor(game: Festival, index: number) {
  return index % game.players + 1
}

export function lampState(game: Festival) {
  const round = rounds[game.lights.length]
  return round ? applyMoves(round.start, round.moves.slice(0, game.step)) : rounds.at(-1)!.goal
}

/** A wrong turn is shown locally and can be undone without changing the shared position. */
export function playTurn(game: Festival, move: string): Festival | null {
  const round = rounds[game.lights.length]
  if (!round || round.moves[game.step] !== move) return null
  if (game.step + 1 < round.moves.length) return { ...game, step: game.step + 1 }
  const lights = [...game.lights, game.color]
  return { ...game, lights, color: lights.length % lampColors.length, step: 0 }
}

// The 1 sentinel preserves leading red lamps (color 0). Each subsequent
// base-five digit is a color. The low digits hold turn and team size.
const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
function checksum(text: string) {
  let value = 7
  for (const char of text) value = (value * 3 + alphabet.indexOf(char)) % alphabet.length
  return alphabet[value]
}

export function festivalCode(game: Festival) {
  const colors = [...game.lights, game.color].reduce((n, color) => n * 5 + color, 1)
  let n = (colors * 3 + game.step) * 11 + game.players - 2
  let digits = ''
  while (n > 0) {
    digits = alphabet[n % alphabet.length] + digits
    n = Math.floor(n / alphabet.length)
  }
  return 'L' + digits + checksum(digits)
}

export function readFestival(input: string): Festival | null {
  if (!input || input.length > 256) return null
  const code = input.trim().replace(/^(?:https?:\/\/[^?#]+\/\?mode=lantern)?#lantern=/i, '')
    .replace(/[\s-]/g, '').toUpperCase()
  if (code.length < 4 || code.length > 10 || code[0] !== 'L') return null
  const digits = code.slice(1, -1)
  if (checksum(digits) !== code.at(-1)) return null
  let n = 0
  for (const char of digits) {
    const digit = alphabet.indexOf(char)
    if (digit === -1) return null
    n = n * alphabet.length + digit
  }
  const players = n % 11 + 2
  const step = Math.floor(n / 11) % 3
  const colors = Math.floor(n / 33).toString(5)
  if (!colors.startsWith('1') || colors.length < 2 || colors.length > lampCount + 2) return null
  const lights = Array.from(colors.slice(1, -1), Number)
  if (step >= (rounds[lights.length]?.moves.length ?? 1)) return null
  const game = { players, lights, step, color: Number(colors.at(-1)) }
  return festivalCode(game) === code ? game : null
}

export function festivalLink(game: Festival) {
  return window.location.origin + appPath('/?mode=lantern#lantern=') + festivalCode(game)
}

export function storedFestival() {
  try {
    return readFestival(localStorage.getItem(lampSave) || '') ?? newFestival()
  } catch {
    return newFestival()
  }
}

export function saveFestival(game: Festival) {
  const code = festivalCode(game)
  try {
    localStorage.setItem(lampSave, code)
  } catch { /* Private browsing can still use the URL. */ }
  window.history.replaceState(window.history.state, '', '#lantern=' + code)
}

export async function downloadFestival(svg: SVGSVGElement) {
  const canvas = document.createElement('canvas')
  canvas.width = 2400
  canvas.height = 1312
  const copy = svg.cloneNode(true) as SVGSVGElement
  copy.setAttribute('width', String(canvas.width))
  copy.setAttribute('height', String(canvas.height))
  const source = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = source
    await image.decode()
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.drawImage(image, 0, 0)
    const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!png) throw new Error('Export failed')
    const link = document.createElement('a')
    link.download = 'SolveJoy-lanterns.png'
    link.href = URL.createObjectURL(png)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  } finally {
    URL.revokeObjectURL(source)
  }
}
