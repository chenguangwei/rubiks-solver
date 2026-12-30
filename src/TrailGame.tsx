import { appPath } from './appPath'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { ArrowRight, Check, Eye, Hand, Sparkles, Star } from 'lucide-react'
import { useI18n } from './i18n'
import { PuzzleIcon, PuzzleStrip, type PickPuzzle } from './Hub'
import { journey, journeyCopy, journeyPath, readStamps, trailRound } from './journey'
import { StageBase, Mascot } from './ThemeWorld'
import { rememberPreference } from './themes'
import { PuzzleCue } from './PuzzleCue'
import { clickSound } from './clickSound'
import { SocialButton } from './SocialShare'
import { SkillBurst } from './SkillBurst'
import { AssistControls } from './DirectGizmo'
import { directOperationHint } from './directTurn'
import { FocusLaunchButton, FocusStageOverlay } from './FocusStageOverlay'
import { PlayCube } from './PlayCube'
import { SOLVED_STATE } from './cube'
import { applyMoves } from './solver-core'
import { apply444Move, SOLVED_444_STATE } from './puzzles/444'
import { apply555Move, SOLVED_555_STATE } from './puzzles/555-cube'
import { cube222Adapter } from './puzzles/222'
import { pyraminxAdapter } from './puzzles/pyraminx'
import { skewbAdapter } from './puzzles/skewb'
import type { CubingPatternState } from './puzzles/cubingPattern'
import type { PuzzleId } from './puzzles/types'

const MiniCube3D = lazy(() => import('./MiniCube3D').then(m => ({ default: m.MiniCube3D })))
const Cube4443D = lazy(() => import('./Cube4443D').then(m => ({ default: m.Cube4443D })))
const Cube5553D = lazy(() => import('./Cube5553D').then(m => ({ default: m.Cube5553D })))
const PatternPuzzle3D = lazy(() => import('./PatternPuzzle3D').then(m => ({ default: m.PatternPuzzle3D })))

type Props = {
  id: PuzzleId
  sound: boolean
  reducedMotion: boolean
  paused: boolean
  choose: PickPuzzle
  onTeam: () => void
}

function TrailPuzzleViewport({
  id,
  appliedMoves,
  turnMove,
  onMove,
  reducedMotion,
  label,
}: {
  id: PuzzleId
  appliedMoves: readonly string[]
  turnMove: string | null
  onMove?: (move: string) => boolean
  reducedMotion: boolean
  label: string
}) {
  const [patternState, setPatternState] = useState<CubingPatternState | null>(null)
  const [failed, setFailed] = useState(false)
  const movesKey = appliedMoves.join(' ')

  useEffect(() => {
    if (id !== '222' && id !== 'pyraminx' && id !== 'skewb') return
    if (import.meta.env.MODE === 'test') return
    let live = true
    const adapter = id === '222' ? cube222Adapter : id === 'pyraminx' ? pyraminxAdapter : skewbAdapter
    adapter
      .init()
      .then(async () => {
        const base = adapter.solvedState()
        const next = movesKey ? await adapter.applyMoves(base, movesKey) : base
        if (live) {
          setPatternState(next)
          setFailed(false)
        }
      })
      .catch(() => {
        if (live) setFailed(true)
      })
    return () => {
      live = false
    }
  }, [id, movesKey])

  const state333 = useMemo(
    () => (id === '333' ? applyMoves(SOLVED_STATE, [...appliedMoves]) : SOLVED_STATE),
    [id, appliedMoves],
  )
  const state444 = useMemo(
    () => (id === '444' ? appliedMoves.reduce((s, m) => apply444Move(s, m), SOLVED_444_STATE) : SOLVED_444_STATE),
    [id, appliedMoves],
  )
  const state555 = useMemo(
    () => (id === '555' ? appliedMoves.reduce((s, m) => apply555Move(s, m), SOLVED_555_STATE) : SOLVED_555_STATE),
    [id, appliedMoves],
  )

  if (id === '333') {
    return (
      <PlayCube
        state={state333}
        resetKey={0}
        reducedMotion={reducedMotion}
        swipeTurns
        onMove={onMove}
      />
    )
  }

  // jsdom has no WebGL context; render the static icon fallback during unit tests.
  if (import.meta.env.MODE === 'test' || failed) {
    return <PuzzleIcon id={id} />
  }

  return (
    <Suspense fallback={<PuzzleIcon id={id} />}>
      {id === '222' ? (
        <MiniCube3D state={patternState} turnMove={turnMove} onMove={onMove} reducedMotion={reducedMotion} compactGizmo />
      ) : id === '444' ? (
        <Cube4443D state={state444} turnMove={turnMove} onMove={onMove} reducedMotion={reducedMotion} compactGizmo />
      ) : id === '555' ? (
        <Cube5553D state={state555} turnMove={turnMove} onMove={onMove} reducedMotion={reducedMotion} compactGizmo />
      ) : (
        <PatternPuzzle3D
          puzzle={id}
          state={patternState}
          turnMove={turnMove}
          onMove={onMove}
          reducedMotion={reducedMotion}
          ariaLabel={label}
          compactGizmo
        />
      )}
    </Suspense>
  )
}

export function TrailGame({ id, paused, sound, reducedMotion, choose, onTeam }: Props) {
  const { language } = useI18n()
  const ui = journeyCopy[language]
  const { setup, solution } = trailRound(id)
  const index = journey.indexOf(id)
  const [stamps, setStamps] = useState(readStamps)
  const [step, setStep] = useState(0)
  const [demo, setDemo] = useState<number | null>(0)
  const [wrong, setWrong] = useState(false)
  const [busy, setBusy] = useState(false)
  const won = step === solution.length
  const last = setup[setup.length - 1 - step]
  const next = [...journey.slice(index + 1), ...journey.slice(0, index)].find(p => !stamps.includes(p))
  const complete = stamps.length === journey.length

  // Sequence of moves currently applied to the visible 3D puzzle.
  const appliedMoves =
    demo !== null ? setup.slice(0, demo + 1) : [...setup, ...solution.slice(0, step)]

  const activeTurnMove =
    demo !== null ? (setup[demo] ?? null) : step > 0 ? (solution[step - 1] ?? null) : null

  useEffect(() => {
    if (paused) return
    if (demo !== null) {
      const timer = window.setTimeout(
        () => setDemo(demo + 1 === setup.length ? null : demo + 1),
        reducedMotion ? 800 : 1200,
      )
      return () => clearTimeout(timer)
    }
    if (busy) {
      const timer = window.setTimeout(() => setBusy(false), reducedMotion ? 0 : 750)
      return () => clearTimeout(timer)
    }
  }, [paused, demo, setup.length, busy, reducedMotion])

  const canPlay = !paused && !won && !busy && demo === null

  function guess(move: string): boolean {
    if (!canPlay) return false
    const correct = solution[step] === move
    if (sound) clickSound(correct && step + 1 === solution.length)
    setWrong(!correct)
    if (!correct) return false
    setBusy(true)
    setStep(step + 1)
    if (step + 1 === solution.length && !stamps.includes(id)) {
      rememberPreference('stamp:' + id, 'won')
      setStamps([...stamps, id])
    }
    return true
  }

  function replay() {
    setWrong(false)
    setStep(0)
    setDemo(0)
  }

  const [focused, setFocused] = useState(false)
  const [viewKey, setViewKey] = useState(0)

  const puzzleViewport = (
    <TrailPuzzleViewport
      key={viewKey}
      id={id}
      appliedMoves={appliedMoves}
      turnMove={activeTurnMove}
      onMove={canPlay ? guess : undefined}
      reducedMotion={reducedMotion}
      label={ui.puzzles[index]}
    />
  )

  return (
    <>
      <PuzzleStrip id={id} play choose={choose} earned={stamps} />
      <section className="play-space trail-stage" aria-label={ui.trail}>
        <div className="cube-stage">
          <FocusLaunchButton onClick={() => setFocused(true)} />
          <div className="cube-scene">
            <StageBase />
            <div className="cube-shadow" />
            <div className="cube-model trail-model" aria-label={ui.puzzles[index]}>
              {!focused && puzzleViewport}
            </div>
            {won && !reducedMotion && <SkillBurst />}
          </div>
          <div className="view-tools trail-score"><Star fill="currentColor" />{ui.progress} {stamps.length} / 6</div>
          <FocusStageOverlay
            open={focused}
            onClose={() => setFocused(false)}
            title={ui.puzzles[index]}
            moveCount={step}
            solved={won}
            turnTick={step}
            statusBanner={wrong ? ui.wrong : demo !== null ? ui.setup : undefined}
            onReset={replay}
            onResetView={() => setViewKey(k => k + 1)}
            disabled={busy || demo !== null}
          >
            {focused && <div className="cube-model trail-model">{puzzleViewport}</div>}
          </FocusStageOverlay>
        </div>
        <div className="coach-wrap">
          <div className="coach-sheet trail-sheet">
            <Mascot mood={won ? 'win' : wrong ? 'oops' : demo !== null ? 'hint' : 'idle'} />
            <div className="lesson-badge"><Sparkles />{ui.puzzles[index]} · {index + 1} / 6</div>
            <h2>{won ? complete ? ui.all : ui.solved : ui.yourTurn}</h2>
            <p>{complete && won ? ui.finish : demo !== null ? ui.trailIntro : ui.trailTips[index]}</p>
            <div className="trail-combo" aria-live="polite">
              {demo !== null ? ui.setup : won ? <Check /> : ui.last}
              {setup.map((move, i) => (
                <span key={i} data-done={i >= setup.length - step}
                  aria-current={i === (demo ?? setup.length - 1 - step) ? 'step' : undefined}>
                  {demo !== null && i > demo ? '?' : <PuzzleCue move={move} puzzle={id} compact />}
                </span>
              ))}
            </div>
            {wrong && <p role="alert">{ui.wrong}</p>}
            {won ? <button className="tile-button emerald" onClick={() => next ? choose(next, true) : onTeam()}>
              {next ? ui.next : ui.party}<ArrowRight />
            </button> : (
              <>
                <div className="direct-tip-pill">
                  <Hand size={15} aria-hidden="true" />
                  <span>{directOperationHint(language)}</span>
                </div>
                <AssistControls>
                  <div className="action-pair">
                    {[last.replace("'", ''), last.replace("'", '') + "'"].map(m => (
                      <button className="tile-button emerald" key={m} onClick={() => guess(m)} disabled={!canPlay}>
                        <PuzzleCue move={m} puzzle={id} compact />
                      </button>
                    ))}
                  </div>
                </AssistControls>
              </>
            )}
            {won && <SocialButton kind="trail" puzzle={id} finished title={ui.puzzles[index] + ' · ' + ui.solved}
              url={new URL(appPath(journeyPath(id, true)), location.origin).href} />}
            <button className="text-button" onClick={replay} disabled={busy || demo !== null}>
              <Eye />{won ? ui.retry : ui.show}
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
