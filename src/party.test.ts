import { describe, expect, it } from 'vitest'
import { FACES, SOLVED_STATE } from './cube'
import { decodeRelay, encodeRelay, nextMove, partyState, patterns, type Relay } from './party'
import { applyMoves, isReachableState } from './solver-core'
import { cubeThemes } from './themes'

// Independently search all six faces, including back, down and left, to
// ensure that even a physical cube has no shorter route in face turns.
function reachable(start: string, depth: number) {
  const turns = FACES.flatMap(face => [face, face + "'", face + '2'])
  const states = new Set([start])
  let layer = [start]
  for (let d = 0; d < depth; d++) {
    layer = layer.flatMap(state => turns.map(move => applyMoves(state, move)))
    for (const state of layer) states.add(state)
  }
  return states
}

const relay: Relay = { level: 5, theme: 'ocean', players: 3, moves: [] }

describe('party patterns', () => {
  it('has six distinct, reachable designs with a visible change on the front', () => {
    expect(new Set(patterns.map(p => p.goal)).size).toBe(6)
    expect(patterns.map(p => p.goal.slice(18, 27))).toEqual([
      'BFBBFBBFB', 'RRRRFRRRR', 'FBBBFBBBF', 'RFRFFFRFR', 'RFFRFFRRR', 'FBFBFBFBF',
    ])
    for (const { start, goal, formula } of patterns) {
      expect(isReachableState(start)).toBe(true)
      expect(isReachableState(goal)).toBe(true)
      expect(applyMoves(SOLVED_STATE, formula)).toBe(goal)
      expect(start.slice(18, 27)).not.toBe(goal.slice(18, 27))
    }
  })

  it.each(patterns)('requires the entire budget for $id', ({ start, goal, moves, id }) => {
    const level = patterns.findIndex(p => p.id === id)
    expect(moves).toHaveLength(level + 1)
    expect(moves.every(m => /^[RUF]['2]?$/.test(m))).toBe(true)
    expect(applyMoves(start, moves)).toBe(goal)
    const fromStart = reachable(start, Math.floor(level / 2))
    const fromGoal = reachable(goal, Math.ceil(level / 2))
    expect([...fromStart].some(state => fromGoal.has(state))).toBe(false)
    for (let steps = 0; steps <= moves.length; steps++) {
      expect(nextMove({ ...relay, level, moves: moves.slice(0, steps) })).toBe(moves[steps] ?? null)
    }
  })

  it('recognizes a different shortest solution and offers no hint on a dead end', () => {
    const alternative = "R U F' U' F R".split(' ')
    expect(alternative[0]).not.toBe(patterns[5].moves[0])
    for (let steps = 1; steps < alternative.length; steps++) {
      expect(nextMove({ ...relay, moves: alternative.slice(0, steps) })).toBe(alternative[steps])
    }
    expect(partyState({ ...relay, moves: alternative })).toBe(patterns[5].goal)
    expect(nextMove({ ...relay, moves: alternative })).toBeNull()
    expect(nextMove({ ...relay, moves: ['R', "R'"] })).toBeNull()
  })
})

describe('party relay codes', () => {
  it('round-trips all themes and player counts, including empty and finished turns', () => {
    for (const [level, pattern] of patterns.entries()) {
      for (const theme of cubeThemes) for (const players of [1, 2, 3, 4]) {
        for (let step = 0; step <= pattern.moves.length; step++) {
          const r = { level, theme, players, moves: pattern.moves.slice(0, step) }
          const code = encodeRelay(r)
          expect(code).toMatch(/^[2-9A-HJKMNP-Z]{3,7}$/)
          expect(decodeRelay(code.toLowerCase().split('').join('-'))).toEqual(r)
          expect(partyState(r)).toBe(applyMoves(pattern.start, r.moves))
        }
      }
    }
  })

  it('keeps incorrect moves so the receiving player can undo them', () => {
    const missed = { ...relay, moves: ['F2', 'F2', 'F2', 'F2', 'F2', 'F2'] }
    expect(decodeRelay(encodeRelay(missed))).toEqual(missed)
    expect(nextMove(missed)).toBeNull()
  })

  it('rejects typos, invalid turns, out-of-range values and moves after completion', () => {
    const code = encodeRelay({ ...relay, moves: ['R', 'U', "F'"] })
    for (let i = 0; i < code.length; i++) {
      const typo = code.slice(0, i) + (code[i] === '2' ? '3' : '2') + code.slice(i + 1)
      expect(decodeRelay(typo)).toBeNull()
    }
    // 3DMH encodes two turns in a one-turn round. 3DKE contains a zero move digit.
    for (const bad of ['', '3DMH', '3DKE', '111', '../?', '2'.repeat(10000)]) {
      expect(decodeRelay(bad)).toBeNull()
    }
    for (const bad of [
      { level: -1 }, { level: 6 }, { level: 2.5 }, { players: 0 }, { players: 5 },
      { moves: ['B'] }, { moves: ['R U'] }, { moves: [...patterns[5].moves, 'R'] },
    ]) {
      expect(() => encodeRelay({ ...relay, ...bad })).toThrow(RangeError)
    }
  })
})
