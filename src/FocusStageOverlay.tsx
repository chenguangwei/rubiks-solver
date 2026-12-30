import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Grid3x3,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Rotate3D,
  RotateCcw,
  Shuffle,
  Timer,
  Undo2,
} from 'lucide-react'
import { useI18n } from './i18n'
import { focusCopy, formatStopwatch } from './focusCopy'
import './FocusStageOverlay.css'

export type FocusPlayback = {
  moves: readonly string[]
  step: number
  playing: boolean
  onGo: (step: number) => void
  onPlay: (playing: boolean) => void
  renderCue?: (move: string) => ReactNode
}

export type FocusOverlayProps = {
  open: boolean
  onClose: () => void
  title?: string
  moveCount?: number
  solved?: boolean
  turnTick?: number
  statusBanner?: ReactNode
  onUndo?: () => void
  canUndo?: boolean
  onScramble?: () => void
  onReset?: () => void
  onResetView: () => void
  disabled?: boolean
  keypad?: ReactNode
  keypadGrid?: 'cube' | 'pattern' | 'custom'
  playback?: FocusPlayback
  children: ReactNode
}

export function FocusLaunchButton({
  onClick,
  className = '',
}: {
  onClick: () => void
  className?: string
}) {
  const { language } = useI18n()
  const ui = focusCopy[language]
  return (
    <button
      type="button"
      className={`focus-launch-btn ${className}`.trim()}
      onClick={onClick}
      title={ui.enterTitle}
      aria-label={ui.enterTitle}
      data-testid="focus-launch-btn"
    >
      <Maximize2 aria-hidden="true" />
      <span>{ui.enter}</span>
    </button>
  )
}

export function FocusStageOverlay({
  open,
  onClose,
  title,
  moveCount = 0,
  solved = false,
  turnTick = 0,
  statusBanner,
  onUndo,
  canUndo = false,
  onScramble,
  onReset,
  onResetView,
  disabled = false,
  keypad,
  keypadGrid = 'custom',
  playback,
  children,
}: FocusOverlayProps) {
  const { language } = useI18n()
  const ui = focusCopy[language]
  const [keypadOpen, setKeypadOpen] = useState(false)

  // Compact stopwatch state: auto-starts on first turn in Focus Mode, auto-stops on solve.
  const [elapsedMs, setElapsedMs] = useState(0)
  const [running, setRunning] = useState(false)
  const [manuallyPaused, setManuallyPaused] = useState(false)
  const startedAtRef = useRef<number | null>(null)
  const baseElapsedRef = useRef(0)
  const lastTurnTickRef = useRef(turnTick)
  const prevSolvedRef = useRef(solved)

  const resetTimer = useCallback(() => {
    setRunning(false)
    setManuallyPaused(false)
    startedAtRef.current = null
    baseElapsedRef.current = 0
    setElapsedMs(0)
  }, [])

  const toggleTimer = useCallback(() => {
    if (running) {
      const now = performance.now()
      const total = baseElapsedRef.current + (startedAtRef.current !== null ? now - startedAtRef.current : 0)
      baseElapsedRef.current = total
      startedAtRef.current = null
      setElapsedMs(total)
      setRunning(false)
      setManuallyPaused(true)
    } else {
      startedAtRef.current = performance.now()
      setManuallyPaused(false)
      setRunning(true)
    }
  }, [running])

  // Sync turnTick ref when overlay opens or closes; pause running timer on close so
  // time outside Focus Mode is not counted.
  useEffect(() => {
    lastTurnTickRef.current = turnTick
    prevSolvedRef.current = solved
    if (!open) {
      if (startedAtRef.current !== null) {
        const total = baseElapsedRef.current + (performance.now() - startedAtRef.current)
        baseElapsedRef.current = total
        startedAtRef.current = null
        setElapsedMs(total)
      }
      setRunning(false)
      setKeypadOpen(false)
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-start timer on first user turn while Focus Mode is open.
  useEffect(() => {
    if (!open) return
    if (turnTick > lastTurnTickRef.current && !running && !manuallyPaused && !solved && !playback) {
      startedAtRef.current = performance.now()
      setRunning(true)
    }
    lastTurnTickRef.current = turnTick
  }, [open, turnTick, running, manuallyPaused, solved, playback])

  // Auto-stop timer when puzzle transitions to solved.
  useEffect(() => {
    if (open && solved && !prevSolvedRef.current && running) {
      const now = performance.now()
      const total = baseElapsedRef.current + (startedAtRef.current !== null ? now - startedAtRef.current : 0)
      baseElapsedRef.current = total
      startedAtRef.current = null
      setElapsedMs(total)
      setRunning(false)
    }
    prevSolvedRef.current = solved
  }, [open, solved, running])

  // Tick timer display at 10Hz while running.
  useEffect(() => {
    if (!open || !running) return
    const id = window.setInterval(() => {
      if (startedAtRef.current === null) return
      setElapsedMs(baseElapsedRef.current + (performance.now() - startedAtRef.current))
    }, 100)
    return () => window.clearInterval(id)
  }, [open, running])

  // Lock page scroll while Focus Mode is open.
  useEffect(() => {
    if (!open) return
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
    }
  }, [open])

  // Keyboard shortcuts: Esc to exit, Z / Ctrl+Z to undo, R to reset view.
  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if ((event.key === 'z' || event.key === 'Z') && onUndo && canUndo && !disabled) {
        if (!event.altKey) {
          event.preventDefault()
          onUndo()
        }
      } else if ((event.key === 'r' || event.key === 'R') && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault()
        onResetView()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose, onUndo, canUndo, disabled, onResetView])

  if (!open) return null

  const isPlayback = Boolean(playback && playback.moves.length > 0)
  const playbackCount = playback?.moves.length ?? 0
  const playbackStep = playback?.step ?? 0
  const playbackCurrentMove = playback && playbackStep < playbackCount ? playback.moves[playbackStep] : null

  const handleScramble = () => {
    resetTimer()
    onScramble?.()
  }

  const handleReset = () => {
    resetTimer()
    onReset?.()
  }

  const overlay = (
    <div
      className="focus-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title} · ${ui.dialogLabel}` : ui.dialogLabel}
      data-keypad={keypadOpen && keypad ? 'open' : 'closed'}
      data-testid="focus-stage-overlay"
    >
      <header className="focus-topbar">
        <div className="focus-meta">
          {title && <span className="focus-meta-title">{title}</span>}
          {title && <span className="focus-meta-dot" aria-hidden="true">·</span>}
          {solved ? (
            <span className="focus-meta-solved">
              <CheckCircle2 aria-hidden="true" />
              {ui.solved}
            </span>
          ) : (
            <span className="focus-meta-count" data-testid="focus-move-count">
              {ui.moves(moveCount)}
            </span>
          )}
        </div>

        <div
          className="focus-timer-wrap"
          data-running={running}
          data-solved={solved && elapsedMs > 0}
        >
          <button
            type="button"
            className="focus-timer-btn"
            onClick={toggleTimer}
            aria-label={running ? ui.timerPause : ui.timerStart}
            title={running ? ui.timerPause : ui.timerStart}
            data-testid="focus-timer-toggle"
          >
            <Timer aria-hidden="true" />
            <span data-testid="focus-timer-value">{formatStopwatch(elapsedMs)}</span>
          </button>
          {elapsedMs > 0 && (
            <button
              type="button"
              className="focus-timer-reset"
              onClick={resetTimer}
              aria-label={ui.timerReset}
              title={ui.timerReset}
              data-testid="focus-timer-reset"
            >
              <RotateCcw aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          className="focus-exit-btn"
          onClick={onClose}
          title={ui.exitTitle}
          aria-label={ui.exitTitle}
          data-testid="focus-exit-btn"
        >
          <Minimize2 aria-hidden="true" />
          <span>{ui.exit}</span>
        </button>
      </header>

      <div className="focus-stage">
        <div className="focus-puzzle-frame">{children}</div>
      </div>

      {statusBanner ? (
        <div className="focus-banner" aria-live="polite">{statusBanner}</div>
      ) : isPlayback && playback ? (
        <div className="focus-banner" aria-live="polite">
          <span>{playbackStep} / {playbackCount}</span>
          {playbackCurrentMove && (
            <strong>{playback.renderCue ? playback.renderCue(playbackCurrentMove) : playbackCurrentMove}</strong>
          )}
        </div>
      ) : (
        <div className="focus-banner">{ui.gestureHint}</div>
      )}

      {keypadOpen && keypad && !isPlayback && (
        <div className="focus-keypad-drawer" role="region" aria-label={ui.keys} data-testid="focus-keypad-drawer">
          {keypadGrid === 'custom' ? (
            keypad
          ) : (
            <div className={keypadGrid === 'pattern' ? 'focus-keypad-grid-pattern' : 'focus-keypad-grid-cube'}>
              {keypad}
            </div>
          )}
        </div>
      )}

      <footer className="focus-bottom">
        <div className="focus-dock" role="toolbar" aria-label={ui.dialogLabel}>
          {isPlayback && playback ? (
            <>
              <button
                type="button"
                className="focus-dock-btn"
                onClick={() => { playback.onPlay(false); playback.onGo(playbackStep - 1) }}
                disabled={playbackStep <= 0}
              >
                <ArrowLeft aria-hidden="true" />
                <span>{ui.prev}</span>
              </button>
              <button
                type="button"
                className="focus-dock-btn"
                data-accent="primary"
                onClick={() => playback.onPlay(!playback.playing)}
                disabled={playbackStep >= playbackCount}
                aria-pressed={playback.playing}
              >
                {playback.playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                <span>{playback.playing ? ui.pause : ui.play}</span>
              </button>
              <button
                type="button"
                className="focus-dock-btn"
                onClick={() => { playback.onPlay(false); playback.onGo(playbackStep + 1) }}
                disabled={playbackStep >= playbackCount}
              >
                <ArrowRight aria-hidden="true" />
                <span>{ui.next}</span>
              </button>
              <button
                type="button"
                className="focus-dock-btn"
                onClick={onResetView}
              >
                <Rotate3D aria-hidden="true" />
                <span>{ui.view}</span>
              </button>
            </>
          ) : (
            <>
              {onUndo && (
                <button
                  type="button"
                  className="focus-dock-btn"
                  onClick={onUndo}
                  disabled={disabled || !canUndo}
                  data-testid="focus-undo-btn"
                >
                  <Undo2 aria-hidden="true" />
                  <span>{ui.undo}</span>
                </button>
              )}
              {onScramble && (
                <button
                  type="button"
                  className="focus-dock-btn"
                  onClick={handleScramble}
                  disabled={disabled}
                  data-testid="focus-scramble-btn"
                >
                  <Shuffle aria-hidden="true" />
                  <span>{ui.scramble}</span>
                </button>
              )}
              {onReset && (
                <button
                  type="button"
                  className="focus-dock-btn"
                  onClick={handleReset}
                  disabled={disabled}
                  data-testid="focus-reset-btn"
                >
                  <RotateCcw aria-hidden="true" />
                  <span>{ui.reset}</span>
                </button>
              )}
              <button
                type="button"
                className="focus-dock-btn"
                onClick={onResetView}
                data-testid="focus-view-btn"
              >
                <Rotate3D aria-hidden="true" />
                <span>{ui.view}</span>
              </button>
              {keypad && (
                <button
                  type="button"
                  className="focus-dock-btn"
                  onClick={() => setKeypadOpen(v => !v)}
                  aria-pressed={keypadOpen}
                  disabled={disabled}
                  data-testid="focus-keys-btn"
                >
                  <Grid3x3 aria-hidden="true" />
                  <span>{ui.keys}</span>
                </button>
              )}
            </>
          )}
        </div>
      </footer>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay
}
