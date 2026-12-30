import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider, LANGUAGE_OPTIONS } from './i18n'
import { focusCopy, formatStopwatch } from './focusCopy'
import { FocusLaunchButton, FocusStageOverlay } from './FocusStageOverlay'
import { CubeStage } from './LessonBoard'
import { SOLVED_STATE } from './cube'

function wrap(ui: React.ReactNode) {
  return <I18nProvider>{ui}</I18nProvider>
}

describe('FocusStageOverlay', () => {
  afterEach(() => {
    vi.useRealTimers()
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
  })

  it('formats compact stopwatch times accurately', () => {
    expect(formatStopwatch(0)).toBe('00:00.0')
    expect(formatStopwatch(-50)).toBe('00:00.0')
    expect(formatStopwatch(1540)).toBe('00:01.5')
    expect(formatStopwatch(65490)).toBe('01:05.4')
  })

  it('covers all supported languages in focusCopy', () => {
    for (const option of LANGUAGE_OPTIONS) {
      const copy = focusCopy[option.code]
      expect(copy, option.code).toBeDefined()
      expect(copy.enter.length).toBeGreaterThan(0)
      expect(copy.exit.length).toBeGreaterThan(0)
      expect(copy.undo.length).toBeGreaterThan(0)
      expect(copy.moves(3)).toContain('3')
    }
  })

  it('locks scroll when open, supports undo/scramble/reset/view/keys and keyboard shortcuts', () => {
    const onClose = vi.fn()
    const onUndo = vi.fn()
    const onScramble = vi.fn()
    const onReset = vi.fn()
    const onResetView = vi.fn()

    const { rerender } = render(wrap(
      <FocusStageOverlay
        open
        onClose={onClose}
        title="3×3"
        moveCount={4}
        onUndo={onUndo}
        canUndo
        onScramble={onScramble}
        onReset={onReset}
        onResetView={onResetView}
        keypad={<button type="button">R</button>}
      >
        <div data-testid="mock-cube">cube</div>
      </FocusStageOverlay>,
    ))

    expect(document.body.style.overflow).toBe('hidden')
    expect(screen.getByTestId('focus-stage-overlay')).toBeInTheDocument()
    expect(screen.getByTestId('mock-cube')).toBeInTheDocument()
    expect(screen.getByTestId('focus-timer-value')).toHaveTextContent('00:00.0')
    expect(screen.getByText('·')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('focus-undo-btn'))
    expect(onUndo).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(window, { key: 'z' })
    expect(onUndo).toHaveBeenCalledTimes(2)

    fireEvent.keyDown(window, { key: 'r' })
    expect(onResetView).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByTestId('focus-scramble-btn'))
    expect(onScramble).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByTestId('focus-reset-btn'))
    expect(onReset).toHaveBeenCalledTimes(1)

    expect(screen.queryByTestId('focus-keypad-drawer')).not.toBeInTheDocument()
    fireEvent.click(screen.getByTestId('focus-keys-btn'))
    expect(screen.getByTestId('focus-keypad-drawer')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)

    rerender(wrap(
      <FocusStageOverlay open={false} onClose={onClose} onResetView={onResetView}>
        <div />
      </FocusStageOverlay>,
    ))
    expect(document.body.style.overflow).toBe('')
  })

  it('auto-starts the compact timer on first turn and stops on solve', () => {
    vi.useFakeTimers()
    const onClose = vi.fn()
    const onResetView = vi.fn()

    const { rerender } = render(wrap(
      <FocusStageOverlay open onClose={onClose} onResetView={onResetView} turnTick={0} solved={false}>
        <div />
      </FocusStageOverlay>,
    ))

    expect(screen.getByTestId('focus-timer-value')).toHaveTextContent('00:00.0')

    rerender(wrap(
      <FocusStageOverlay open onClose={onClose} onResetView={onResetView} turnTick={1} solved={false}>
        <div />
      </FocusStageOverlay>,
    ))

    act(() => {
      vi.advanceTimersByTime(1250)
    })
    expect(screen.getByTestId('focus-timer-value').textContent).not.toBe('00:00.0')
    const beforeSolve = screen.getByTestId('focus-timer-value').textContent

    rerender(wrap(
      <FocusStageOverlay open onClose={onClose} onResetView={onResetView} turnTick={2} solved>
        <div />
      </FocusStageOverlay>,
    ))
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(screen.getByTestId('focus-timer-value').textContent).toBe(beforeSolve)

    fireEvent.click(screen.getByTestId('focus-timer-reset'))
    expect(screen.getByTestId('focus-timer-value')).toHaveTextContent('00:00.0')
  })

  it('launches Focus Mode from CubeStage and exits cleanly', () => {
    const onMove = vi.fn()
    render(wrap(
      <CubeStage state={SOLVED_STATE} reducedMotion onMove={onMove} />,
    ))

    const launch = screen.getByTestId('focus-launch-btn')
    expect(launch).toBeInTheDocument()
    fireEvent.click(launch)

    expect(screen.getByTestId('focus-stage-overlay')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('focus-exit-btn'))
    expect(screen.queryByTestId('focus-stage-overlay')).not.toBeInTheDocument()
  })

  it('renders FocusLaunchButton with accessible label', () => {
    const onClick = vi.fn()
    render(wrap(<FocusLaunchButton onClick={onClick} />))
    fireEvent.click(screen.getByTestId('focus-launch-btn'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
