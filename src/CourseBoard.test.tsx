import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CourseBoard } from './CourseBoard'
import { beginnerPlan, stageSolved } from './beginner'
import { SOLVED_STATE } from './cube'
import { COURSE_SAVE, FIRST_SCRAMBLE, isCourseCube, readCourse, saveCourse, setupCourse, startCourse } from './course'
import { courseCopy } from './courseCopy'
import { courseLabels } from './courseLabels'
import { applyMoves } from './solver-core'

const ui = courseLabels.en
const button = (name: string) => screen.getByRole('button', { name })
const click = (name: string) => fireEvent.click(button(name))
const mount = (input?: string) => render(<CourseBoard reducedMotion sound={false} input={input} />)

describe('complete 3x3 course', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('follows the physical scramble and seven uninterrupted checkpoints, with correct arrows and quizzes', () => {
    const { container } = mount()
    click(ui.take)
    click(ui.fromSolved)
    const arrow = () => container.querySelector('[data-guidance]')?.getAttribute('data-guidance')
    function follow(move: string) {
      expect(arrow()).toBe(move)
      const confirm = container.querySelector('.course-sheet .tile-button.emerald')!
      expect(confirm).toHaveTextContent(ui.moveDone + ' · ' + move)
      fireEvent.click(confirm)
    }

    FIRST_SCRAMBLE.forEach(follow)
    expect(readCourse()?.moves).toEqual(FIRST_SCRAMBLE)
    click(ui.matched)
    let cube = applyMoves(SOLVED_STATE, FIRST_SCRAMBLE)
    const plan = beginnerPlan(cube)
    for (const [index, stage] of plan.entries()) {
      expect(readCourse()).toMatchObject({ stage: index, origin: cube, moves: [], physical: true })
      expect(stage.moves.length).toBeGreaterThan(0)
      stage.moves.forEach(follow)
      cube = applyMoves(cube, stage.moves)
      expect(cube).toBe(stage.state)
      expect(stageSolved(cube, index)).toBe(true)
      const quiz = courseCopy.en[index]
      click(quiz.choices[(quiz.answer + 1) % 3])
      expect(readCourse()?.stage).toBe(index)
      expect(screen.queryByText(ui.next)).toBeNull()
      click(quiz.choices[quiz.answer])
      expect(screen.getByText(quiz.why)).toBeInTheDocument()
      click(index === 6 ? ui.check : ui.next)
    }
    expect(cube).toBe(SOLVED_STATE)
    expect(screen.getByText(ui.solved)).toBeInTheDocument()
    expect(readCourse()).toMatchObject({ stage: 7, origin: SOLVED_STATE })
  }, 25000)

  it('keeps a demo and an incorrect attempt out of progress and resumes after a refresh', () => {
    vi.useFakeTimers()
    const view = mount()
    click(ui.start)
    act(() => vi.runOnlyPendingTimers())
    click(ui.demoStep)
    expect(button('Half turn F2')).toBeDisabled()
    act(() => vi.advanceTimersByTime(800))
    expect(readCourse()?.moves).toEqual([])
    act(() => vi.advanceTimersByTime(1550))
    click('Clockwise F')
    expect(screen.getByText(ui.wrong)).toBeInTheDocument()
    click('Undo F')
    click('Half turn F2')
    const saved = readCourse()
    expect(saved?.moves).toEqual(['F2'])
    view.unmount()
    const resumed = mount()
    expect(resumed.container.querySelector('[data-guidance]')).toHaveAttribute('data-guidance', 'L')
    click('Prev')
    expect(readCourse()?.moves).toEqual([])
  })

  it('accepts alternative turns, repairs disturbed layers, and checks the net against the actual position', () => {
    const start = applyMoves(SOLVED_STATE, 'D')
    saveCourse(startCourse(start, false, true))
    const { container } = mount()
    expect(readCourse()?.stage).toBe(4)
    click('F')
    click(ui.compare)
    const net = within(screen.getByRole('dialog')).getByRole('img')
    const live = [...net.querySelectorAll('rect')].map(square => square.getAttribute('data-face')).join('')
    expect(live).toBe(applyMoves(start, 'F'))
    click('Close')
    click(ui.guided)
    expect(container.querySelector('[data-guidance]')).toHaveAttribute('data-guidance', "F'")
    click(ui.solo)
    click("F'")
    for (let i = 0; i < 3; i++) click('D')
    expect(screen.getByText(ui.quiz)).toBeInTheDocument()
    expect(readCourse()?.moves).toEqual(['F', "F'", 'D', 'D', 'D'])
  })

  it('validates hand-entered colors and keeps an earlier run until the new cube is accepted', () => {
    const earlier = startCourse(applyMoves(SOLVED_STATE, 'U'), false)
    saveCourse(earlier)
    const invalid = 'R' + SOLVED_STATE.slice(1)
    expect(isCourseCube(invalid)).toBe(false)
    const first = mount(invalid)
    expect(button(ui.use)).toBeDisabled()
    expect(readCourse()).toEqual(earlier)
    first.unmount()
    const next = applyMoves(SOLVED_STATE, FIRST_SCRAMBLE)
    mount(next)
    click(ui.use)
    expect(readCourse()).toMatchObject({ origin: next, physical: true, stage: 0 })
  })

  it('rejects a malformed local save', () => {
    localStorage.setItem(COURSE_SAVE, JSON.stringify({ ...startCourse(SOLVED_STATE, false), moves: ['oops'] }))
    expect(readCourse()).toBeNull()
  })

  it('keeps the current cue through a turn, then restores the starting cube after a group preview', () => {
    vi.useFakeTimers()
    const setup = setupCourse(['R2', "D'"], true)
    saveCourse(setup)
    const { container } = mount()
    const cue = () => container.querySelector('.course-sequence [aria-current]')?.textContent
    click(ui.demoGroup)
    act(() => vi.advanceTimersByTime(800))
    expect(cue()).toBe('R2')
    act(() => vi.advanceTimersByTime(550))
    expect(cue()).toBe("D'")
    act(() => vi.advanceTimersByTime(1050))
    act(() => vi.advanceTimersByTime(1550))
    expect(cue()).toBe('R2')
    expect(readCourse()).toEqual(setup)
    click(ui.moveDone + ' · R2')
    expect(button('Prev · R2')).toBeEnabled()
  })

  it('lets players step through separate worked examples without altering the game', () => {
    const original = startCourse(applyMoves(SOLVED_STATE, FIRST_SCRAMBLE), false)
    saveCourse(original)
    mount()
    click(ui.trick)
    const study = within(screen.getByRole('dialog'))
    fireEvent.click(study.getByRole('button', { name: 'Example 2' }))
    fireEvent.click(study.getByRole('button', { name: 'Next' }))
    expect(study.getByRole('button', { name: 'Prev' })).toBeEnabled()
    fireEvent.click(study.getByRole('button', { name: 'Next' }))
    expect(study.getByRole('button', { name: ui.replay })).toBeInTheDocument()
    click('Close')
    expect(readCourse()).toEqual(original)
  })

  it('rejects corrupted saved course runs with extra moves on finished stage or divergent guided moves', () => {
    saveCourse({
      stage: 7,
      origin: SOLVED_STATE,
      moves: ['R'],
      setup: [],
      anchor: 0,
      physical: false,
      solo: false,
      assisted: false,
    })
    expect(readCourse()).toBeNull()

    const scrambled = applyMoves(SOLVED_STATE, FIRST_SCRAMBLE)
    saveCourse({
      stage: 0,
      origin: scrambled,
      moves: ['B', 'B', 'B', 'B', 'B', 'B', 'B', 'B', 'B', 'B'],
      setup: [],
      anchor: 0,
      physical: false,
      solo: false,
      assisted: false,
    })
    expect(readCourse()).toBeNull()
  })
})
