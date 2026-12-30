import { appPath } from './appPath'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft, ArrowRight, Box, Camera, CheckCircle2, ChevronDown, Hand, LoaderCircle,
  Pause, Play, Pyramid, Rotate3D, RotateCcw, Share2, Shuffle, Sparkles,
} from 'lucide-react'
import { useI18n } from './i18n'
import { getPuzzleDefinition } from './puzzles/catalog'
import type { PuzzleId } from './puzzles/types'
import { PuzzleCue } from './PuzzleCue'
import { directOperationHint } from './directTurn'
import { FocusLaunchButton, FocusStageOverlay } from './FocusStageOverlay'
import { SocialDialog } from './SocialShare'
import './PuzzleStage.css'

type PuzzleStageProps = {
  puzzle: PuzzleId
  children: ReactNode
  status: string
  message: string
  busy: boolean
  fingerprint: string
  onScramble: () => void
  onReset: () => void
  onPhoto?: () => void
  stickers?: readonly string[]
  historyHint?: string[] | null
  manual: {
    active: boolean
    enabled: boolean
    start: () => void
    onUndo?: () => void
    history: readonly string[]
    controls: ReactNode
    input?: ReactNode
  }
  solution: {
    enabled: boolean
    solve: () => void
    moves: readonly string[] | null
    step: number
    go: (step: number) => void
    playing: boolean
    play: (playing: boolean) => void
  }
}

// Keep the solver state in each puzzle's own adapter. A common stage puts
// playback, manual input and setup beside the same unobstructed viewport.
export function PuzzleStage({
  puzzle, children, status, message, busy, fingerprint, onScramble, onReset,
  onPhoto, stickers, historyHint, manual, solution,
}: PuzzleStageProps) {
  const { t, language } = useI18n()
  const name = t(`practice.display.${puzzle}`)
  const short = t(`practice.short.${puzzle}`)
  const definition = getPuzzleDefinition(puzzle)
  const pattern = puzzle === 'pyraminx' || puzzle === 'skewb'
  const label = pattern ? name : short
  const Icon = puzzle === 'pyraminx' ? Pyramid : Box
  const { moves, step, playing, play, go } = solution
  const count = moves?.length ?? 0
  const ready = !busy && status !== 'loading'
  const [sharing, setSharing] = useState(false)
  const [focused, setFocused] = useState(false)
  const [view, setView] = useState(0)
  const [notice, setNotice] = useState('')
  const sequence = useRef<HTMLDivElement>(null)
  const [turnTick, setTurnTick] = useState(0)
  const prevHistoryLenRef = useRef(manual.history.length)

  useEffect(() => {
    if (manual.history.length > prevHistoryLenRef.current) {
      setTurnTick(n => n + 1)
    }
    prevHistoryLenRef.current = manual.history.length
  }, [manual.history.length])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3300)
    return () => window.clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    // Scroll only the sequence, never the surrounding page or the preview.
    const rail = sequence.current
    const active = rail?.children[Math.min(step, count - 1)] as HTMLElement | undefined
    if (!rail || !active) return
    rail.scrollLeft = active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2
  }, [step, count])

  function seek(index: number) {
    play(false)
    go(index)
  }

  return (
    <section className="puzzle-stage" aria-label={name} data-puzzle-id={puzzle}>
      <div className="puzzle-view" aria-label={label + (pattern ? ' main puzzle frame' : ' main cube frame')}>
        <FocusLaunchButton onClick={() => setFocused(true)} />
        <div className="puzzle-viewport" key={view}>{!focused && children}</div>
        <div className="puzzle-view-tools">
          <button onClick={() => {
            setView(n => n + 1)
            setNotice(t('practice.message.previewDraggable', { puzzle: short }))
          }}>
            <Rotate3D />{t('stage.rotateView')}
          </button>
          <button onClick={onReset} disabled={!ready}><RotateCcw />{t('scan.reset')}</button>
          <button onClick={() => { play(false); setSharing(true) }}><Share2 />{t('stage.share')}</button>
        </div>
        {sharing && <SocialDialog kind="puzzle" puzzle={puzzle} title={name}
          url={new URL(appPath(definition.route), location.origin).href} close={() => setSharing(false)} />}
        {notice && <p className="puzzle-notice" role="status">{notice}</p>}
        <FocusStageOverlay
          open={focused}
          onClose={() => setFocused(false)}
          title={label}
          moveCount={manual.history.length}
          solved={status === 'solved'}
          turnTick={turnTick}
          onUndo={manual.onUndo}
          canUndo={ready && !count && manual.history.length > 0}
          onScramble={onScramble}
          onReset={onReset}
          onResetView={() => setView(n => n + 1)}
          disabled={!ready}
          keypad={manual.controls}
          keypadGrid={pattern ? 'pattern' : 'cube'}
          playback={moves && count > 0 ? {
            moves,
            step,
            playing,
            onGo: seek,
            onPlay: play,
            renderCue: move => <PuzzleCue puzzle={puzzle} move={move} />,
          } : undefined}
        >
          {focused && <div className="puzzle-viewport" key={view}>{children}</div>}
        </FocusStageOverlay>
      </div>

      <section className="puzzle-desk">
        <div className="puzzle-heading">
          <Icon />
          <h1>{name}</h1>
        </div>
        <p className="puzzle-message" data-status={status} role={status === 'error' ? 'alert' : 'status'}>
          {busy || status === 'loading' ? <LoaderCircle className="puzzle-loading" /> :
            status === 'solved' ? <CheckCircle2 /> : null}
          {message}
        </p>
        {!count && ready && (
          <div className="direct-tip-pill">
            <Hand size={15} aria-hidden="true" />
            <span>{directOperationHint(language)}</span>
          </div>
        )}

        {moves && count > 0 && (
          <section className="puzzle-playback" aria-label={(puzzle === '555' ? name : label) + ' solution route'}>
            <div className="puzzle-progress" aria-label={label + ' current step'}>
              <span>{t('practice.currentStep')}</span>
              <strong>{moves[step] ? <PuzzleCue puzzle={puzzle} move={moves[step]} /> : t('practice.solved')}</strong>
              <span>{step === count ? t('practice.solvedInMoves', { count }) :
                t('practice.moveOf', { current: step + 1, total: count })}</span>
            </div>
            <div className="puzzle-play-buttons" aria-label={label + ' playback controls'}>
              <button onClick={() => seek(step - 1)} disabled={!step}><ArrowLeft />{t('solution.prev')}</button>
              <button className="puzzle-primary" onClick={() => play(!playing)}
                disabled={step >= count} aria-pressed={playing}>
                {playing ? <Pause /> : <Play />}{t(playing ? 'solution.pause' : 'solution.play')}
              </button>
              <button onClick={() => seek(step + 1)} disabled={step >= count}>{t('solution.next')}<ArrowRight /></button>
            </div>
            <div className="puzzle-sequence" ref={sequence} aria-label={label + ' move sequence'}>
              {moves.map((move, index) => (
                <button key={index} onClick={() => seek(index)} aria-current={index === step ? 'step' : undefined}
                  title={t('practice.moveOf', { current: index + 1, total: count })}
                  className={index < step ? 'passed' : undefined}
                  data-testid={puzzle === '222' ? 'mini-cube-move' : puzzle === '444' ? 'cube-444-move' : 'pattern-puzzle-move'}>
                  {move}
                </button>
              ))}
            </div>
          </section>
        )}

        {!pattern && <h2 className="visually-hidden">{t(`practice.control.${puzzle}.heading`)}</h2>}
        <div className="puzzle-actions" data-pattern={pattern} aria-label={label + ' solve dock'}>
          <button className={count || manual.active ? 'puzzle-random' : 'puzzle-random puzzle-gold'}
            aria-label={t(`practice.random.${puzzle}`)} disabled={!ready} onClick={onScramble}>
            <Shuffle />{t('scan.randomScramble')}
          </button>
          {onPhoto && <button disabled={!ready} onClick={onPhoto}><Camera />{t('scan.photoSolve')}</button>}
          {!count && <>
            <button onClick={manual.start} aria-pressed={manual.active} disabled={!manual.enabled}>
              <Hand />{t('main.manualSolve')}
            </button>
            <button className="puzzle-primary" onClick={solution.solve}
              disabled={!solution.enabled || historyHint === null}>
              <Sparkles />{status === 'solving' ? t('solve.solving') : t('main.aiSolve')}
            </button>
          </>}
        </div>

        {historyHint === null && <small>{t('practice.message.solveNeedsHistory', { puzzle: short })}</small>}
        {manual.active && !count && (
          <section className="puzzle-manual" aria-label={label + ' manual controls'}>
            <div className={pattern ? 'puzzle-keys puzzle-keys-pattern' : 'puzzle-keys'}>{manual.controls}</div>
            {manual.input}
            <div className="puzzle-log">
              <span>{t('practice.manualMoveCount', { count: manual.history.length })}</span>
              <span dir="ltr">{manual.history.length ? manual.history.join(' ') : t('practice.noManualMoves')}</span>
            </div>
          </section>
        )}

        <details className="puzzle-info">
          <summary>{t('practice.inspectState')}<ChevronDown /></summary>
          <p>{pattern ? t(`practice.notation.${puzzle}`) : t(`practice.control.${puzzle}.description`)}</p>
          {onPhoto && <p>{t('practice.message.imageImport.todo', { puzzle: short })}</p>}
          <div aria-label={label + ' state summary'}>
            <span>{t(`practice.status.${status}`)}</span>
            <span>{t(`practice.scope.${definition.capabilities.solveScope}`)}</span>
            <span>{t('practice.metric.state', { fingerprint })}</span>
            <span>{moves ? t('practice.metric.moves', { count }) : t('practice.metric.noRoute')}</span>
            <span>{t('practice.metric.manualMoves', { count: manual.history.length })}</span>
            {historyHint !== undefined && <span>{historyHint === null ? t('practice.metric.manualOnly') :
              historyHint.length ? t('practice.metric.reversibleMoves', { count: historyHint.length }) :
                t('practice.metric.solvedBaseline')}</span>}
            <span>{t('practice.metric.stickers', { count: definition.stickerCount })}</span>
          </div>
        </details>
      </section>
      {stickers && <div className="visually-hidden">
        {stickers.map((color, index) => <span key={index} aria-label={`${short} sticker ${index + 1} ${color}`} />)}
      </div>}
    </section>
  )
}
