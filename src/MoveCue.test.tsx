import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FACES, SOLVED_STATE } from './cube'
import { LANGUAGE_OPTIONS } from './i18n'
import { MoveCue, MovePad } from './MoveCue'
import { moveInfo } from './moveText'
import { parseMove } from './moves'
import { applyMoves } from './solver-core'
import { NotationContext } from './themes'

describe('move instructions', () => {
  it('tracks the front strip for each straight arrow and reads B looking straight at the back', () => {
    // Follow green for straight arrows, white for circular arrows.
    const cases = [
      ['R', 'up', 5], ["R'", 'down', 32], ['L', 'down', 30], ["L'", 'up', 3],
      ['U', 'left', 37], ["U'", 'right', 10], ['D', 'right', 16], ["D'", 'left', 43],
      ['F', 'cw', 12], ["F'", 'ccw', 41], ['B', 'cw', 39], ["B'", 'ccw', 14],
    ] as const
    for (const [move, direction, index] of cases) {
      const parsed = parseMove(move)!
      const { arrow } = moveInfo(parsed, 'zh')
      expect(arrow).toBe(direction)
      expect(applyMoves(SOLVED_STATE, move)[index]).toBe(arrow === 'cw' || arrow === 'ccw' ? 'U' : 'F')
    }
    expect(moveInfo(parseMove("B'")!, 'zh').description).toBe('正对背面，逆时针转 90°')
    expect(moveInfo(parseMove('D')!, 'zh').description).toBe('底层向右转 90°')
  })

  it('distinguishes all 18 gestures in each language, including half turns', () => {
    for (const { code } of LANGUAGE_OPTIONS) {
      const cues = FACES.flatMap(face => ['', "'", '2'].map(suffix => moveInfo(parseMove(face + suffix)!, code)))
      expect(new Set(cues.map(cue => cue.description)).size).toBe(18)
      expect(cues.filter(cue => cue.arrow === 'half')).toHaveLength(6)
    }
  })

  it('keeps friendly, dual and pro labels distinct without changing the move', () => {
    const view = render(<MoveCue move="R" />)
    expect(screen.getByText('Right')).toBeVisible()
    expect(screen.getByText('R')).toBeVisible()
    expect(screen.getByRole('img')).toHaveAccessibleName('Right layer up 90° · R')
    view.rerender(<NotationContext value="friendly"><MoveCue move="R" detailed /></NotationContext>)
    expect(screen.getByText('Right layer up 90°')).toBeVisible()
    expect(screen.queryByText('R')).toBeNull()
    view.rerender(<NotationContext value="pro"><MoveCue move="R" /></NotationContext>)
    expect(screen.getByText('R')).toBeVisible()
    expect(view.container.querySelector('.cue-gesture')).toBeNull()
  })

  it('sends the same move from an expert key and a plain-language control', () => {
    const onMove = vi.fn()
    const view = render(<MovePad onMove={onMove} includeHalf />)
    fireEvent.click(screen.getByRole('button', { name: "L'" }))
    view.rerender(<NotationContext value="friendly"><MovePad onMove={onMove} includeHalf /></NotationContext>)
    fireEvent.click(screen.getByRole('button', { name: 'Left layer up 90°' }))
    fireEvent.click(screen.getByRole('button', { name: 'Bottom half turn' }))
    expect(onMove.mock.calls).toEqual([["L'"], ["L'"], ['D2']])
  })
})
