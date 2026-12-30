import { describe, expect, it } from 'vitest'
import { SOLVED_STATE } from './cube'
import { challengeDay, dailyLesson, initialCube, lessons, linkedDay, linkedLesson } from './lessons'
import { applyMoves } from './solver-core'

describe('cube lessons', () => {
  it('only accepts playable lesson numbers and valid calendar dates from shared links', () => {
    for (const n of ['-1', '0', '1.5', '7', '01', '1e0', 'NaN']) expect(linkedLesson('?lesson=' + n)).toBeUndefined()
    expect(linkedLesson('?lesson=6')).toBe(5)
    expect(linkedDay('?day=2025-02-29')).toBeUndefined()
    expect(linkedDay('?day=2024-02-29T00:00Z')).toBeUndefined()
    expect(challengeDay(linkedDay('?day=2024-02-29')!)).toBe('2024-02-29')
  })

  it('adds the fourth white edge in one turn and aligns the cross with all side centers', () => {
    const whiteEdges = (cube: string) => [1, 3, 5, 7].filter(index => cube[index] === 'U')
    expect(initialCube).toBe(applyMoves(SOLVED_STATE, lessons[0].setup))
    expect(whiteEdges(initialCube)).toHaveLength(3)
    expect(lessons[0].moves).toEqual(['R'])
    const cross = applyMoves(initialCube, lessons[0].moves)
    expect(whiteEdges(cross)).toHaveLength(4)
    for (const offset of [9, 18, 36, 45]) {
      expect(cross[offset + 1]).toBe(cross[offset + 4])
    }
  })

  it('solves the remaining five levels from their physical setup sequences', () => {
    expect(lessons).toHaveLength(6)
    for (const { setup, moves } of lessons.slice(1)) {
      const start = applyMoves(SOLVED_STATE, setup)
      expect(start).not.toBe(SOLVED_STATE)
      expect(applyMoves(start, moves)).toBe(SOLVED_STATE)
    }
  })

  it('keeps the daily puzzle stable until local midnight and reverses its five turns', () => {
    const puzzle = dailyLesson(new Date(2026, 11, 31))
    expect(dailyLesson(new Date(2026, 11, 31, 23, 59))).toEqual(puzzle)
    expect(dailyLesson(new Date(2027, 0, 1))).not.toEqual(puzzle)
    expect(puzzle.moves).toHaveLength(5)
    for (const move of puzzle.moves) expect(move).toMatch(/^[RUF]'?$/)
    const start = applyMoves(SOLVED_STATE, puzzle.setup)
    expect(start).not.toBe(SOLVED_STATE)
    expect(applyMoves(start, puzzle.moves)).toBe(SOLVED_STATE)
  })

  it('handles pre-1970 local dates without producing undefined moves', () => {
    const puzzle = dailyLesson(new Date(1969, 11, 31))
    expect(puzzle.moves).toHaveLength(5)
    for (const move of puzzle.moves) expect(move).toMatch(/^[RUF]'?$/)
    expect(applyMoves(applyMoves(SOLVED_STATE, puzzle.setup), puzzle.moves)).toBe(SOLVED_STATE)
  })
})
