import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { PuzzleCue, PuzzleKey } from './PuzzleCue'
import { NotationContext } from './themes'

describe('solver move cues', () => {
  it.each([
    ['222', "R'", 'Right layer down 90°'],
    ['444', 'Fw2', 'Front · 2 layers · half turn 180°'],
    ['555', "Bw'", 'Back · 2 layers · counterclockwise 90°'],
    ['pyraminx', 'U', 'Top corner · clockwise 120°'],
    ['pyraminx', "u'", 'Top tip · counterclockwise 120°'],
    ['skewb', 'U', 'Top back left axis · clockwise 120°'],
    ['skewb', "R'", 'Bottom back right axis · counterclockwise 120°'],
    ['skewb', 'L', 'Bottom front left axis · clockwise 120°'],
    ['skewb', 'B', 'Bottom back left axis · clockwise 120°'],
  ] as const)('explains %s %s beside the original code', (puzzle, move, description) => {
    render(<PuzzleCue puzzle={puzzle} move={move} />)
    expect(screen.getByTitle(description)).toHaveTextContent(move)
  })

  it('preserves key names and respects both single notation settings', () => {
    const onMove = vi.fn()
    render(<>
      <PuzzleKey puzzle="pyraminx" move="r" disabled={false} onMove={onMove} />
      <NotationContext value="friendly"><PuzzleCue puzzle="pyraminx" move="u" /></NotationContext>
      <NotationContext value="pro"><PuzzleCue puzzle="444" move="Rw" /></NotationContext>
    </>)
    const key = screen.getByRole('button', { name: 'r' })
    expect(key).toHaveAttribute('title', 'Right tip · clockwise 120°')
    fireEvent.click(key)
    expect(onMove).toHaveBeenCalledWith('r')
    expect(screen.getByTitle('Top tip · clockwise 120°').textContent).toBe('Top tip120°')
    expect(screen.getByTitle('Right · 2 layers · clockwise 90°').textContent).toBe('Rw')
  })
})
