import { ArrowRight, Box, Check, CirclePlay, Flag,
  Hand, Lightbulb, Map, Pause, Rotate3D, RotateCcw, Share2, Sparkle, Star,
  Trophy, Undo2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { clickSound } from './clickSound'
import { AssistControls } from './DirectGizmo'
import { directOperationHint } from './directTurn'
import { FocusLaunchButton, FocusStageOverlay, type FocusPlayback } from './FocusStageOverlay'
import { PlayCube } from './PlayCube'
import { MoveCue, MovePad } from './MoveCue'
import { useNotation } from './themes'
import { SOLVED_STATE, type Face } from './cube'
import { parseMove } from './moves'
import { applyMoves } from './solver-core'
import { useI18n } from './i18n'
import { challengeDay, dailyLesson, lessons, linkedDay } from './lessons'
import { deskCopy } from './deskCopy'
import { SocialDialog } from './SocialShare'
import { courseLabels } from './courseLabels'
import { lessonCopy } from './lessonCopy'
import { journeyCopy } from './journey'
import { SkillBurst } from './SkillBurst'
import { Mascot, StageBase } from './ThemeWorld'

export type CubeFocusOptions = {
  title?: string
  moveCount?: number
  solved?: boolean
  statusBanner?: ReactNode
  onUndo?: () => void
  canUndo?: boolean
  onScramble?: () => void
  onReset?: () => void
  disabled?: boolean
  keypad?: ReactNode
  playback?: FocusPlayback
}

type StageProps = {
  state: string
  onMove?: (move: string) => void
  onPaint?: (index: number) => void
  onShare?: (cube: string) => void
  reducedMotion: boolean
  highlightFace?: Face
  guidanceMove?: string
  targetStickers?: readonly number[]
  tapTargetMove?: string
  viewFace?: Face
  viewAction?: ReactNode
  toolLabel?: ReactNode
  swipeTurns?: boolean
  resetKey?: number
  celebrate?: boolean
  focus?: CubeFocusOptions
}

export function CubeStage({ onShare, viewAction, toolLabel, resetKey = 0, celebrate, swipeTurns, focus, ...cube }: StageProps) {
  const { t, language } = useI18n()
  const copy = lessonCopy[language]
  const [view, setView] = useState(0)
  const [help, setHelp] = useState(false)
  const [focused, setFocused] = useState(false)
  const [turnTick, setTurnTick] = useState(0)
  useEffect(() => {
    if (!help) return
    const id = window.setTimeout(() => setHelp(false), 2300)
    return () => window.clearTimeout(id)
  }, [help])
  const effectiveSwipe = swipeTurns ?? (!!cube.onMove && !cube.onPaint)
  const handleMove = cube.onMove
    ? (move: string) => {
        setTurnTick(n => n + 1)
        cube.onMove?.(move)
      }
    : undefined
  const cubeEl = <PlayCube {...cube} onMove={handleMove} swipeTurns={effectiveSwipe} resetKey={resetKey + view} />
  return (
    <div className="cube-stage">
      <FocusLaunchButton onClick={() => setFocused(true)} />
      <div className="cube-scene">
        <StageBase />
        <div className="cube-shadow" />
        <div className="cube-model">
          {!focused && cubeEl}
        </div>
        <Sparkle className="glint glint-a" /><Sparkle className="glint glint-b" />
        <Sparkle className="glint glint-c" />
        {celebrate && !cube.reducedMotion && <SkillBurst />}
        {celebrate && !cube.reducedMotion && (
          <div className="celebration" aria-hidden="true">
            {Array.from({ length: 32 }, (_, i) => (
              <i key={i} style={{ '--r': (i * 71) % 360 + 'deg' } as CSSProperties} />
            ))}
          </div>
        )}
      </div>
      <div className="view-tools">
        <button title={copy.view} aria-label={t('stage.rotateView') + ' · ' + copy.view}
          onClick={() => { setView(v => v + 1); setHelp(true) }}><Rotate3D /></button>
        {!help && toolLabel ? toolLabel : <span><Hand size={18} />{help ? t('practice.message.previewDraggable', { puzzle: '3D' }) : copy.drag}</span>}
        {viewAction ?? <button title={t('stage.share')} aria-label={t('stage.share')} disabled={!onShare} onClick={() => onShare?.(cube.state)}><Share2 /></button>}
      </div>
      <FocusStageOverlay
        open={focused}
        onClose={() => setFocused(false)}
        title={focus?.title ?? '3×3'}
        moveCount={focus?.moveCount}
        solved={focus?.solved ?? celebrate}
        turnTick={turnTick}
        statusBanner={focus?.statusBanner}
        onUndo={focus?.onUndo}
        canUndo={focus?.canUndo}
        onScramble={focus?.onScramble}
        onReset={focus?.onReset}
        onResetView={() => setView(v => v + 1)}
        disabled={focus?.disabled}
        keypad={focus?.keypad ?? (handleMove ? <MovePad onMove={handleMove} /> : undefined)}
        playback={focus?.playback}
      >
        {focused && <div className="cube-model">{cubeEl}</div>}
      </FocusStageOverlay>
    </div>
  )
}

type BoardProps = {
  level: number
  daily: boolean
  cleared: number[]
  onEarn: (level: number) => void
  onLevel: (level: number | 'daily' | 'course') => void
  explore: ReactNode
  renderActions: (cube: string) => ReactNode
  onShare: (cube: string) => void
  reducedMotion: boolean
  sound: boolean
}

export function LessonBoard({ level, daily, cleared, onEarn, onLevel, onShare, reducedMotion, sound, explore, renderActions }: BoardProps) {
  const { language, t } = useI18n()
  const copy = lessonCopy[language]
  const friendly = useNotation() === 'friendly'

  const [today] = useState(() => linkedDay(window.location.search) ?? new Date())
  const [sharing, setSharing] = useState(false)
  const { setup: puzzleSetup, moves: route } = daily ? dailyLesson(today) : lessons[level]
  // A beginner with a solved physical cube can practise the same edge lift
  // in a single setup turn, without having to copy a long scramble.
  const [simpleCross, setSimpleCross] = useState(false)
  const setup = simpleCross ? ["R'"] : puzzleSetup
  const [reverseHalf, setReverseHalf] = useState(false)
  const moves = reverseHalf ? ["F'", "F'"] : route
  const [step, setStep] = useState(0)
  const [wrong, setWrong] = useState('')
  const [hint, setHint] = useState(false)
  const [demo, setDemo] = useState<'focus' | 'turn' | null>(null)
  const [physical, setPhysical] = useState<number | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const expected = moves[step]
  const face = expected?.[0] as Face | undefined
  const complete = step === moves.length
  const ready = physical === null && !wrong && !demo && !complete
  const state = applyMoves(SOLVED_STATE, physical === null
    ? [...setup, ...moves.slice(0, step), ...(wrong ? [wrong] : [])]
    : setup.slice(0, physical))

  function reset() {
    setWrong('')
    setStep(0)
    setReverseHalf(false)
    setSimpleCross(false)
    setHint(false)
    setDemo(null)
    setPhysical(null)
    setResetKey(key => key + 1)
  }

  function turn(move: string) {
    if (!ready) return
    const chooseReverse = !daily && level === 2 && step === 0 && move === "F'"
    const correct = move === expected || chooseReverse
    if (sound) clickSound(correct && step + 1 === moves.length)
    if (!correct) {
      setWrong(move)
      return
    }
    if (chooseReverse) setReverseHalf(true)
    setHint(false)
    setStep(step + 1)
    if (step + 1 === moves.length && !daily) onEarn(level)
  }

  useEffect(() => {
    if (!demo) return
    const id = demo === 'focus'
      ? window.setTimeout(() => setDemo('turn'), 400)
      : window.setTimeout(() => setDemo(null), 1400)
    return () => window.clearTimeout(id)
  }, [demo])

  const buttons = {
    R: [copy.up, copy.down],
    U: [copy.left, copy.right],
    F: [copy.clockwise, copy.reverse],
  } as const
  const first = !daily && level === 0 && physical === null && !complete && !wrong && !demo
  const hub = journeyCopy[language]
  const title = physical !== null ? copy.real : complete ? daily ? copy.won : copy.done
    : daily ? copy.daily : copy.titles[level]
  const description = physical !== null ? copy.align
    : complete ? daily ? t('controls.moves', { count: moves.length }) : copy.rewards[level]
    : wrong ? wrong[0] === face ? copy.wrongWay : copy.wrongFace
    : demo ? copy.demoing : daily ? copy.dailyText : first ? hub.action : copy.prompts[level]
  const last = level === lessons.length - 1
  const setupMove = physical !== null ? setup[physical] : null
  const focus = setupMove ? parseMove(setupMove)?.face
    : (hint || wrong || demo) && physical === null ? face : undefined
  function undo() {
    if (wrong) {
      setWrong('')
      return
    }
    if (step > 0 && !demo && physical === null) {
      setStep(step - 1)
    }
  }

  return (
    <>
      <div className="play-space warmup-space" data-intro={first}>
        <CubeStage swipeTurns targetStickers={first ? [23] : undefined}
          tapTargetMove={first ? expected : undefined}
          toolLabel={ready ? <span><Hand />{first ? hub.swipe : hub.gesture}</span> : undefined} state={demo === 'turn' ? applyMoves(state, expected) : state}
          resetKey={resetKey} onShare={physical !== null ? onShare : () => setSharing(true)} onMove={ready ? turn : undefined}
          guidanceMove={first ? expected : setupMove ?? (physical === null && !wrong && (demo === 'focus' || (hint && !demo)) ? expected : undefined)}
          reducedMotion={reducedMotion} highlightFace={focus} celebrate={complete}
          focus={{
            title: daily ? copy.daily : copy.titles[level],
            moveCount: step,
            solved: complete,
            statusBanner: wrong ? description : expected && !complete ? <MoveCue move={expected} detailed /> : undefined,
            onUndo: undo,
            canUndo: Boolean(wrong || (step > 0 && !demo && physical === null)),
            onReset: reset,
          }} />
        <section className="coach-wrap">
          <div className="coach-sheet">
            <Mascot mood={complete ? 'win' : wrong ? 'oops' : hint ? 'hint' : 'idle'} />
            <div className="lesson-badge">
              {daily ? <Trophy /> : <Flag fill="currentColor" />}
              {first ? hub.lesson : daily ? today.toLocaleDateString(language, { month: 'short', day: 'numeric' }) : `${copy.level} ${level + 1} / ${lessons.length}`}
            </div>
            <div aria-live="polite">
              <h2>{first && <span className="cross-goal" aria-hidden="true">{Array.from({ length: 9 }, (_, i) =>
                <i key={i} data-lit={i === 4 || i % 2 === 1} />)}</span>}{title}</h2>
              <p className="instruction">{description}</p>
            </div>
            {physical !== null ? (
              <>
                {setupMove && <p className="setup-move" aria-live="polite"><MoveCue move={setupMove} detailed /></p>}
                <div className="sequence setup-sequence move-strip">
                  {setup.map((move, i) => <span className={i < physical ? 'passed' : i === physical ? 'now' : ''} key={i}>
                    <MoveCue move={move} compact />
                  </span>)}
                </div>
                <div className="action-pair">
                  <button className="tile-button" disabled={!physical} onClick={() => setPhysical(physical - 1)}>{t('solution.prev')}</button>
                  <button className="tile-button emerald" onClick={() => setPhysical(physical < setup.length ? physical + 1 : null)}
                    aria-label={!friendly && setupMove ? t('solution.next') + ' · ' + setupMove : undefined}>
                    {setupMove ? <>{t('solution.next')} · <MoveCue move={setupMove} compact /></> : copy.ready}
                  </button>
                </div>
                <button className="text-button" onClick={reset}><X />{t('utility.close')}</button>
              </>
            ) : complete ? (
              <>
                <div className="won-star"><Star fill="currentColor" /></div>
                <button className="tile-button emerald" onClick={() => daily ? onLevel(0) : last ? onLevel('course') : onLevel(level + 1)}>
                  {daily ? copy.learn : last ? courseLabels[language].nav : copy.next} <ArrowRight />
                </button>
                <button className="text-button" onClick={reset}><RotateCcw />{copy.retry}</button>
              </>
            ) : (
              <>
                {moves.length > 1 && (
                  <div className="sequence move-strip" aria-label={t('algorithm.step', { current: step + 1, total: moves.length })}>
                    {moves.map((move, i) => <span className={i < step ? 'passed' : i === step ? 'now' : ''} key={i}>
                      {daily && i >= step && !(i === step && hint) ? '?' : <MoveCue move={move} compact />}
                    </span>)}
                  </div>
                )}
                {wrong ? (
                  <button className="tile-button emerald" onClick={() => { setWrong(''); setHint(true) }}
                    aria-label={friendly ? undefined : copy.undo + ' ' + wrong}><Undo2 />{copy.undo} <MoveCue move={wrong} /></button>
                ) : (
                  <>
                    <div className="direct-tip-pill">
                      <Hand size={15} aria-hidden="true" />
                      <span>{directOperationHint(language)}</span>
                    </div>
                    <AssistControls>
                      {daily ? (
                        <div className="action-pair daily-actions cue-choices">
                          {['R', 'U', 'F', "R'", "U'", "F'"].map(move =>
                            <button key={move} disabled={!!demo} className={hint && move === expected ? 'tile-button emerald' : 'tile-button'}
                              aria-label={friendly ? undefined : move} onClick={() => turn(move)}><MoveCue move={move} /></button>)}
                        </div>
                      ) : (
                        <div className="action-pair" data-face={face}>
                          {buttons[face as 'R'|'U'|'F'].map((label, i) => {
                            const move = face + (i ? "'" : '')
                            return (
                              <button key={move} onClick={() => turn(move)} disabled={!!demo} aria-label={label}
                                className={`tile-button ${!first || move === expected ? 'emerald' : ''} ${hint && move === expected ? 'hinted' : ''}`}>
                                <MoveCue move={move} />
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </AssistControls>
                  </>
                )}
                {(hint || wrong || demo) && <p className="hint-text"><MoveCue move={expected} detailed /></p>}
                <div className="coach-extras">
                  <button className="text-button" disabled={!!wrong || !!demo} aria-pressed={hint}
                    onClick={() => { setHint(!hint); setResetKey(key => key + 1) }}><Lightbulb />{copy.hint}</button>
                  <button className="text-button" disabled={!!wrong}
                    onClick={() => {
                      if (!demo) setResetKey(key => key + 1)
                      setDemo(demo ? null : 'focus')
                    }}>{demo ? <Pause /> : <CirclePlay />}{copy.demo}</button>
                </div>
              </>
            )}
          </div>
          {physical === null && (
            <button className="physical-link" onClick={() => { reset(); setSimpleCross(!daily && level === 0); setPhysical(0) }}><Box />{copy.real}<ArrowRight /></button>
          )}
        </section>
      </div>
      {sharing && <SocialDialog kind="puzzle" cube={applyMoves(SOLVED_STATE, puzzleSetup)}
        title={daily ? copy.daily + ' · ' + challengeDay(today) : copy.titles[level]}
        url={window.location.origin + import.meta.env.BASE_URL +
          (daily ? '?mode=daily&day=' + challengeDay(today) : '?lesson=' + (level + 1))}
        close={() => setSharing(false)} />}
      <section className="lesson-path" id="path">
        <div className="path-heading">
          <h1><Map />{daily ? copy.daily : deskCopy[language].learn}</h1>
          <span><Star fill="currentColor" />{cleared.length === lessons.length ? copy.end : `${cleared.length} / ${lessons.length}`}</span>
        </div>
        <ol>
          {copy.titles.map((name, index) => (
            <li key={index}>
              <button aria-label={`${copy.level} ${index + 1} · ${name}`}
                aria-current={!daily && level === index ? 'step' : undefined}
                onClick={() => { reset(); onLevel(index) }}>
                <span className="level-token">{cleared.includes(index) ? <Check strokeWidth={4} /> : index + 1}</span>
                <span>{name}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
      <section className="quick-solve">
        <h2>{copy.quick}</h2>
        {renderActions(state)}
      </section>
      {explore}
    </>
  )
}
