import { describe, expect, it } from 'vitest'
import { beginnerPlan, stageSolved } from './beginner'
import { SOLVED_STATE } from './cube'
import { initialCube } from './lessons'
import { applyMoves, UnsolvableCubeError } from './solver-core'

// Verify checkpoints against the flat net independently of the planner's slots.
const sides = [9, 18, 36, 45]
function assertGoal(state: string, index: number) {
  for (const i of [1, 3, 5, 7]) expect(state[i]).toBe('U')
  const width = index === 0 ? 1 : index === 1 ? 3 : 6
  for (const start of sides) {
    const offset = index === 0 ? start + 1 : start
    expect(state.slice(offset, offset + width)).toBe(SOLVED_STATE.slice(offset, offset + width))
  }
  if (index >= 1) expect(state.slice(0, 9)).toBe('UUUUUUUUU')
  if (index >= 3) for (const i of [28, 30, 32, 34]) expect(state[i]).toBe('D')
  if (index >= 4) for (const start of sides) expect(state[start + 7]).toBe(state[start + 4])
  if (index >= 5) {
    for (const indices of [[29, 26, 15], [27, 24, 44], [33, 53, 42], [35, 51, 17]]) {
      const colors = (s: string) => indices.map(i => s[i]).sort().join('')
      expect(colors(state)).toBe(colors(SOLVED_STATE))
    }
  }
  if (index === 6) expect(state).toBe(SOLVED_STATE)
}

function verifyPlan(input: string) {
  let state = input
  const stages = beginnerPlan(state)
  expect(stages).toHaveLength(7)
  for (const [index, stage] of stages.entries()) {
    expect(stage.moves.length === 0).toBe(stageSolved(state, index))
    expect(stage.moves).toEqual(stage.groups.flatMap(group => group.moves))
    for (const group of stage.groups) {
      expect(group.moves.length).toBeGreaterThan(0)
      expect(group.moves.every(move => /^[URFDLB]['2]?$/.test(move))).toBe(true)
      const before = state
      state = applyMoves(state, group.moves)
      // All insertions and swaps preserve the earlier layers at the end
      // of the formula. The last corner twist deliberately disturbs them.
      if (index > 0 && index < 6) expect(stageSolved(state, index - 1)).toBe(true)
      if (group.kind === 'twistCorners') {
        const working = [29, 26, 15]
        expect(group.moves).toEqual("R U R' U' R U R' U'".split(' '))
        expect(before[29]).not.toBe('D')
        expect(group.target).toEqual(working.map(i => before[i]))
        expect(working.map(i => state[i]).sort()).toEqual([...group.target].sort())
      }
      if (group.kind === 'align') expect(group.moves.every(m => m.startsWith('D'))).toBe(true)
    }
    expect(state).toBe(stage.state)
    expect(stageSolved(state, index)).toBe(true)
    assertGoal(state, index)
  }
  return stages
}

describe('beginner layer-by-layer plan', () => {
  it('skips finished goals and recognizes the introductory cross', () => {
    expect(verifyPlan(SOLVED_STATE).every(stage => !stage.groups.length)).toBe(true)
    expect(verifyPlan(initialCube)[0].moves).toEqual(['R'])
    const bottom = applyMoves(SOLVED_STATE, 'D')
    expect(verifyPlan(bottom).map(stage => stage.moves)).toEqual([[], [], [], [], ["D'"], [], []])
    expect(stageSolved(applyMoves(SOLVED_STATE, 'U'), 0)).toBe(false)
  })

  it('solves 120 reproducible scrambles, including the tricky extraction cases', () => {
    let seed = 43
    function pick(list: string) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return list[Math.floor(seed / 2 ** 32 * list.length)].trim()
    }
    const seen = new Set<string>()
    for (let i = 0; i < 120; i++) {
      const scramble = Array.from({ length: 25 }, () => pick('URFDLB') + pick(" '2"))
      const plan = verifyPlan(applyMoves(SOLVED_STATE, scramble))
      for (const group of plan.flatMap(stage => stage.groups)) seen.add(group.kind)
    }
    expect(seen).toEqual(new Set(['petal', 'cross', 'freeCorner', 'corner', 'freeMiddle', 'middle',
      'orientEdges', 'alignEdges', 'placeCorners', 'twistCorners', 'align']))
  }, 15000)

  it('does not build a lesson from invalid, flipped or nonstandard input', () => {
    expect(() => beginnerPlan('')).toThrow(UnsolvableCubeError)
    const flipped = [...SOLVED_STATE]
    flipped[7] = 'F'
    flipped[19] = 'U'
    expect(() => beginnerPlan(flipped.join(''))).toThrow(UnsolvableCubeError)
    expect(() => beginnerPlan(applyMoves(SOLVED_STATE, 'x'))).toThrow(UnsolvableCubeError)
  })
})
