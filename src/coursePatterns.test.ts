import { describe, expect, it } from 'vitest'
import { stageSolved } from './beginner'
import { coursePatterns, exampleState } from './coursePatterns'
import { SOLVED_STATE } from './cube'
import { applyMoves } from './solver-core'

const formulas = coursePatterns.zh.map(stage => stage.map(p => p.formula))

// Check the stickers a learner is told to look at in each reverse-built demo.
function at(state: string, ...indices: number[]) {
  return indices.map(i => state[i]).join('')
}

describe('course pattern handbook', () => {
  it('uses the same executable examples in all ten languages', () => {
    expect(Object.keys(coursePatterns).sort()).toEqual(['de', 'en', 'es', 'fr', 'ja', 'ko', 'pt', 'ru', 'zh', 'zh-Hant'])
    for (const stages of Object.values(coursePatterns)) {
      expect(stages).toHaveLength(7)
      expect(stages.map(stage => stage.map(p => p.formula))).toEqual(formulas)
      for (const { when, formula } of stages.flat()) {
        expect(when.trim().length).toBeGreaterThan(0)
        expect(formula).toMatch(/^[URFDLB]['2]?( [URFDLB]['2]?)*$/)
      }
    }
  })

  it('gathers a white petal without losing the other three and lifts aligned white-green edges', () => {
    const [petal, alignAndLift, lift] = formulas[0]
    const start = exampleState(0, 0)
    expect(at(start, 23, 12)).toBe('FU') // front-right edge, white facing right
    expect(start[28]).not.toBe('U')
    const daisy = applyMoves(start, petal)
    expect(daisy).toBe(exampleState(0, 2))
    expect(at(daisy, 28, 32, 34, 30)).toBe('UUUU')
    expect(at(daisy, 28, 25)).toBe('UF')
    expect(at(applyMoves(daisy, lift), 7, 19)).toBe('UF')
    const left = exampleState(0, 1)
    expect(at(left, 30, 43)).toBe('UF')
    expect(at(applyMoves(left, alignAndLift), 7, 19)).toBe('UF')
  })

  it('distinguishes white on the right, front or underside of the bottom front-right corner', () => {
    formulas[1].forEach((formula, i) => {
      const state = exampleState(1, i)
      expect(stageSolved(state, 0)).toBe(true)
      expect(at(state, 29, 26, 15)).toBe(['RFU', 'FUR', 'URF'][i])
      expect(at(applyMoves(state, formula), 8, 20, 9)).toBe('UFR')
    })
  })

  it('inserts each middle edge from the stated bottom slot with the matching sticker facing out', () => {
    const sources = [[25, 28], [25, 28], [16, 32]]
    const destinations = [[23, 12], [21, 41], [12, 23]]
    formulas[2].forEach((formula, i) => {
      const state = exampleState(2, i)
      expect(stageSolved(state, 1)).toBe(true)
      const colors = ['FR', 'FL', 'RF'][i]
      expect(at(state, ...sources[i])).toBe(colors)
      expect(at(applyMoves(state, formula), ...destinations[i])).toBe(colors)
    })
  })

  it('goes from a dot to a back-right L, then a left-right line and a cross', () => {
    const [dot, elbow, line] = formulas[3]
    const yellow = (state: string) => [28, 32, 34, 30].filter(i => state[i] === 'D')
    const start = exampleState(3, 0)
    expect(stageSolved(start, 2)).toBe(true)
    expect(yellow(start)).toEqual([])
    const l = applyMoves(start, dot)
    expect(l).toBe(exampleState(3, 1))
    expect(yellow(l)).toEqual([32, 34])
    expect(elbow).toBe(line + ' ' + line)
    const horizontal = applyMoves(l, line)
    expect(horizontal).toBe(exampleState(3, 2))
    expect(yellow(horizontal)).toEqual([32, 30])
    expect(stageSolved(applyMoves(horizontal, line), 3)).toBe(true)
  })

  it('converts an opposite swap into two adjacent swaps without breaking the cross', () => {
    const [setup, frontRight, backLeft] = formulas[4]
    const sides = (state: string) => at(state, 25, 16, 52, 43)
    const start = exampleState(4, 0)
    expect(stageSolved(start, 3)).toBe(true)
    expect(sides(start)).toBe('BRFL')
    const pairs = applyMoves(start, setup)
    expect(sides(pairs)).toBe('RFLB')
    expect(sides(exampleState(4, 1))).toBe('RFBL')
    const remaining = applyMoves(pairs, frontRight)
    expect(remaining).toBe(exampleState(4, 2))
    expect(sides(remaining)).toBe('FRLB')
    expect(stageSolved(remaining, 3)).toBe(true)
    expect(stageSolved(applyMoves(remaining, backLeft), 4)).toBe(true)
  })

  it('keeps the stated front corner fixed while cycling the other three in the stated direction', () => {
    const [none, keepRight, keepLeft] = formulas[5]
    const corners = [[29, 26, 15], [27, 24, 44], [33, 53, 42], [35, 51, 17]]
    const names = (state: string) => corners.map(ids => at(state, ...ids).split('').sort().join(''))
    const solved = names(SOLVED_STATE)
    const positions = (state: string) => names(state).map(name => solved.indexOf(name))
    const start = exampleState(5, 0)
    expect(stageSolved(start, 4)).toBe(true)
    expect(positions(start).every((slot, i) => slot !== i)).toBe(true)
    expect(positions(applyMoves(start, none))).toEqual([2, 1, 3, 0])
    expect(positions(exampleState(5, 2))).toEqual([2, 1, 3, 0])
    expect(positions(exampleState(5, 1))).toEqual([0, 2, 3, 1])
    expect(stageSolved(applyMoves(exampleState(5, 2), keepLeft), 5)).toBe(true)
    expect(stageSolved(applyMoves(exampleState(5, 1), keepRight), 5)).toBe(true)
  })

  it('finishes a full last layer with one eight-move pair for right-facing yellow and two for front-facing yellow', () => {
    const [right, front, advance] = formulas[6]
    const lastTurns = [advance, advance, advance].join(' ')
    const start = exampleState(6, 0)
    expect(stageSolved(start, 5)).toBe(true)
    expect(start[15]).toBe('D')
    const first = applyMoves(start, right)
    expect(first).toBe(exampleState(6, 2))
    expect(first[29]).toBe('D')
    const second = applyMoves(first, advance)
    expect(second[26]).toBe('D')
    expect(second[26]).toBe(first[44]) // front-left moves to front-right
    expect(front).toBe(right + ' ' + right)
    const demoFront = exampleState(6, 1)
    expect(stageSolved(demoFront, 5)).toBe(true)
    expect(demoFront[26]).toBe('D')
    expect(applyMoves(demoFront, front)[29]).toBe('D')
    const halfway = applyMoves(second, right)
    expect(halfway[29]).not.toBe('D')
    const bottom = applyMoves(second, front)
    expect(at(bottom, 27, 29, 33, 35)).toBe('DDDD')
    expect(applyMoves(bottom, lastTurns)).toBe(SOLVED_STATE)
  })
})
