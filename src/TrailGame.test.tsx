import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Alg } from 'cubing/alg'
import { puzzles } from 'cubing/puzzles'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { journey, journeyCopy, readStamps, trailRound } from './journey'
import type { PuzzleId } from './puzzles/types'
import { TrailGame } from './TrailGame'

const ui = journeyCopy.en
const models: Record<PuzzleId, string> = {
  '222': '2x2x2', '333': '3x3x3', pyraminx: 'pyraminx', skewb: 'skewb', '444': '4x4x4', '555': '5x5x5',
}

describe('trail puzzle models', () => {
  it('visits each puzzle once', () => {
    expect([...journey].sort()).toEqual(Object.keys(models).sort())
  })

  it.each(journey)('undoes the %s scramble in reverse, with no early finish', async id => {
    const { playerId, setup, solution } = trailRound(id)
    expect(playerId).toBe(models[id])
    const solved = (await puzzles[playerId].kpuzzle()).defaultPattern()
    const scramble = new Alg(setup.join(' '))
    expect(scramble.invert().toString()).toBe(solution.join(' '))
    expect(setup.length).toBeGreaterThan(0)
    let state = solved.applyAlg(scramble)
    for (const move of solution) {
      expect(state.isIdentical(solved)).toBe(false)
      expect(state.applyAlg(new Alg(move).invert()).isIdentical(solved)).toBe(false)
      state = state.applyAlg(move)
    }
    expect(state.isIdentical(solved)).toBe(true)
  })
})

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const turn = (move: string) => button(new RegExp(`${move}$`))
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })

function mount(initial: PuzzleId) {
  const choose = vi.fn()
  const onTeam = vi.fn()
  function Game({ paused = false }) {
    const [id, setId] = useState(initial)
    return <TrailGame key={id} id={id} sound={false} reducedMotion paused={paused}
      onTeam={onTeam} choose={(puzzle, play) => {
        choose(puzzle, play)
        if (play) setId(puzzle)
      }} />
  }
  const { rerender } = render(<Game />)
  return { choose, onTeam, pause: (paused: boolean) => rerender(<Game paused={paused} />) }
}

function watch(id: PuzzleId) {
  const { setup } = trailRound(id)
  setup.forEach((move, index) => {
    expect(button(ui.show)).toBeDisabled()
    expect(document.querySelector('[aria-current="step"]')).toHaveTextContent(new RegExp(`${move}$`))
    expect(screen.queryAllByText('?')).toHaveLength(setup.length - index - 1)
    tick(800)
  })
  expect(button(ui.show)).toBeEnabled()
}

function play(move: string) {
  fireEvent.click(turn(move))
  tick(0)
}

describe('trail rounds with reduced motion', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    localStorage.clear()
  })

  it('pauses the demo, rejects a wrong final turn and restarts from the first move on replay', () => {
    const { pause } = mount('333')
    pause(true)
    tick(3000)
    expect(turn('U')).toBeDisabled()
    pause(false)
    watch('333')
    play('U')
    play('R')
    expect(screen.getByRole('alert')).toHaveTextContent(ui.wrong)
    expect(readStamps()).toEqual([])
    expect(turn("R'")).toBeEnabled()
    fireEvent.click(button(ui.show))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(turn('U')).toBeDisabled()
    watch('333')
    play('U')
    play("R'")
    expect(readStamps()).toEqual(['333'])
    fireEvent.click(button(ui.retry))
    watch('333')
    play('U')
    play("R'")
    expect(screen.getByText(`${ui.progress} 1 / 6`)).toBeInTheDocument()
  })

  it('switches puzzles during the demo and opens the solver for the current puzzle', () => {
    const { choose } = mount('555')
    tick(800)
    const pyramid = screen.getByRole('link', { name: ui.puzzles[2] })
    expect(pyramid).toHaveAttribute('href', '/?mode=trail&cube=pyraminx')
    fireEvent.click(pyramid)
    expect(choose).toHaveBeenCalledWith('pyraminx', true)
    expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent(ui.puzzles[2])
    watch('pyraminx')
    expect(turn("U'")).toBeEnabled()
    fireEvent.click(screen.getByRole('link', { name: ui.open }))
    expect(choose).toHaveBeenLastCalledWith('pyraminx', false)
    expect(readStamps()).toEqual([])
  })

  it('carries stamps between rounds, wraps around and opens team play after all six', () => {
    const order = [...journey.slice(3), ...journey.slice(0, 3)]
    const { onTeam } = mount(order[0])
    order.forEach((id, i) => {
      expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent(ui.puzzles[journey.indexOf(id)])
      expect(screen.getByText(`${ui.progress} ${i} / 6`)).toBeInTheDocument()
      watch(id)
      for (const move of trailRound(id).solution) {
        const wrong = new Alg(move).invert().toString()
        play(wrong)
        expect(document.querySelector('[aria-current="step"]')).toHaveTextContent(new RegExp(`${wrong}$`))
        expect(screen.getByRole('alert')).toHaveTextContent(ui.wrong)
        expect(readStamps()).toHaveLength(i)
        play(move)
        expect(screen.queryByRole('alert')).toBeNull()
      }
      expect(readStamps().sort()).toEqual(order.slice(0, i + 1).sort())
      const done = i + 1 === journey.length
      expect(screen.getByRole('heading')).toHaveTextContent(done ? ui.all : ui.solved)
      fireEvent.click(button(done ? ui.party : ui.next))
    })
    expect(onTeam).toHaveBeenCalledTimes(1)
  })

  it('solves the 3x3 trail directly on the cube via hover floating arrows with side buttons collapsed', () => {
    mount('333')
    watch('333')
    const assist = document.querySelector('details.assist-controls')!
    expect(assist).not.toHaveAttribute('open')

    // Hover top-front-right corner (index 20 -> has U, U', R, R' floating arrows!)
    const corner = document.querySelector('[data-index="20"] path')!
    fireEvent.pointerMove(corner, { pointerType: 'mouse' })
    expect(document.querySelector('[data-gizmo-move="U"]')).toBeInTheDocument()

    // Execute first reverse move (U) directly from the floating arrow on the cube
    fireEvent.click(document.querySelector('[data-gizmo-move="U"]')!)
    tick(0)
    expect(screen.queryByRole('alert')).toBeNull()

    // Try wrong move (R) directly on the cube -> rejected with alert, no stamp
    fireEvent.pointerMove(document.querySelector('[data-index="20"] path')!, { pointerType: 'mouse' })
    fireEvent.click(document.querySelector('[data-gizmo-move="R"]')!)
    tick(0)
    expect(screen.getByRole('alert')).toHaveTextContent(ui.wrong)
    expect(readStamps()).toEqual([])

    // Execute second reverse move (R') directly on the cube -> earns stamp!
    fireEvent.pointerMove(document.querySelector('[data-index="20"] path')!, { pointerType: 'mouse' })
    fireEvent.click(document.querySelector('[data-gizmo-move="R\'"]')!)
    tick(0)
    expect(readStamps()).toEqual(['333'])
    expect(screen.getByRole('heading')).toHaveTextContent(ui.solved)
  })
})
