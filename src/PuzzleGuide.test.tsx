import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { beginnerPlan } from './beginner'
import { COURSE_SAVE, FIRST_SCRAMBLE } from './course'
import { SOLVED_STATE } from './cube'
import { trailRound } from './journey'
import PuzzleGuide from './PuzzleGuide'
import type { PuzzleId } from './puzzles/types'
import { applyMoves } from './solver-core'

vi.mock('cubing/twisty', () => import('./testTwistyPlayer'))

function mount(id: PuzzleId = '333', reducedMotion = true) {
  const actions = { onCourse: vi.fn(), onSelectPuzzle: vi.fn(), onOpenPuzzle: vi.fn(), onTry: vi.fn() }
  const view = render(<PuzzleGuide selectedPuzzleId={id} reducedMotion={reducedMotion} {...actions} />)
  return { ...actions, ...view }
}

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(button(name))
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })

describe('interactive puzzle guide', () => {
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    localStorage.clear()
  })

  it('links physical setup to the first checkpoint and can preview each stage without writing progress', () => {
    const { container, onCourse, onOpenPuzzle } = mount()
    const cue = () => container.querySelector('[data-guidance]')?.getAttribute('data-guidance')
    click('Set up the example')
    const next = button('Next')
    for (const move of FIRST_SCRAMBLE) {
      expect(cue()).toBe(move)
      fireEvent.click(next)
    }
    expect(next).toBeDisabled()
    click('Ready to solve')
    const plan = beginnerPlan(applyMoves(SOLVED_STATE, FIRST_SCRAMBLE))
    for (const [i, stage] of plan.entries()) {
      expect(cue()).toBe(stage.moves[0])
      expect(screen.getByRole('progressbar')).toHaveAttribute('max', String(stage.moves.length))
      if (i < 6) click('Next level')
    }
    click('Start seven stages')
    expect(onCourse).toHaveBeenCalledOnce()
    click(/Middle layer/)
    expect(cue()).toBe(plan[2].moves[0])
    click('Open solver')
    expect(onOpenPuzzle).toHaveBeenCalledWith('333')
    expect(localStorage.getItem(COURSE_SAVE)).toBeNull()
  })

  it('pauses on the right move, supports stepping back and cancels timers on stage changes', () => {
    vi.useFakeTimers()
    mount()
    const progress = () => screen.getByRole('progressbar').getAttribute('value')
    click('Hint')
    expect(screen.getByText(/A piece with two colors/)).toBeVisible()
    click('Play')
    tick(1450)
    expect(progress()).toBe('1')
    click('Pause')
    tick(3000)
    expect(progress()).toBe('1')
    click('Prev')
    expect(progress()).toBe('0')
    click('Play')
    click(/Yellow cross/)
    expect(button('Hint')).toHaveAttribute('aria-expanded', 'false')
    tick(3000)
    expect(progress()).toBe('0')
    expect(button('Play')).toBeEnabled()
  })

  it.each(['222', 'pyraminx', 'skewb', '444', '555'] as const)('uses the actual %s trail model and moves', async id => {
    const { container, onTry, onOpenPuzzle, onSelectPuzzle } = mount(id)
    const { playerId, setup, solution } = trailRound(id)
    await waitFor(() => expect(button('Next')).toBeEnabled())
    const model = container.querySelector('guide-twisty') as HTMLElement & { experimentalSetupAlg: string; play: () => void }
    expect(model.dataset.puzzle).toBe(playerId)
    expect(model.experimentalSetupAlg).toBe(setup.join(' '))
    for (const move of solution) {
      click('Next')
      expect(model.experimentalSetupAlg.split(' ').at(-1)).toBe(move)
    }
    expect(model.play).not.toHaveBeenCalled()
    expect(button('Next')).toBeDisabled()
    expect(button('Replay')).toBeEnabled()
    click('Try a round')
    expect(onTry).toHaveBeenCalledWith(id)
    click('Open solver')
    expect(onOpenPuzzle).toHaveBeenCalledWith(id)
    click('3x3')
    expect(onSelectPuzzle).toHaveBeenCalledWith('333')
  })

  it('animates just the current move when motion is enabled', async () => {
    const { container } = mount('444', false)
    await waitFor(() => expect(button('Next')).toBeEnabled())
    vi.useFakeTimers()
    const model = container.querySelector('guide-twisty') as HTMLElement & { alg: string; play: () => void }
    click('Next')
    expect(model.alg).toBe('Rw')
    expect(model.play).toHaveBeenCalledOnce()
    expect(button('Next')).toBeDisabled()
    tick(850)
    expect(button('Next')).toBeEnabled()
  })
})
