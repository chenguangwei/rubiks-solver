import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Hand, Lightbulb, Map, Pause, Play, RotateCcw, Shuffle } from 'lucide-react'
import type { TwistyPlayer } from 'cubing/twisty'
import { beginnerPlan } from './beginner'
import { FIRST_SCRAMBLE, currentGroup, locatePiece } from './course'
import { courseCopy } from './courseCopy'
import { courseLabels } from './courseLabels'
import { GoalCube } from './CourseTrail'
import { SOLVED_STATE } from './cube'
import { PuzzleIcon } from './Hub'
import { useI18n } from './i18n'
import { journey, journeyCopy, trailRound } from './journey'
import { lessonCopy } from './lessonCopy'
import { MoveCue } from './MoveCue'
import { parseMove } from './moves'
import { PlayCube } from './PlayCube'
import { PuzzleCue } from './PuzzleCue'
import { guideHeading, puzzleGuideCopy } from './puzzleGuideCopy'
import type { PuzzleId } from './puzzles/types'
import { applyMoves } from './solver-core'
import { StageBase } from './ThemeWorld'
import './PuzzleGuide.css'

type Props = {
  selectedPuzzleId: PuzzleId
  onSelectPuzzle: (id: PuzzleId) => void
  onOpenPuzzle: (id: PuzzleId) => void
  onCourse: () => void
  onTry: (id: PuzzleId) => void
  reducedMotion: boolean
}

type Phase = 'loading' | 'ready' | 'error'

// Use the same model, starting pose and short turns as the corresponding trail round.
function TrailPreview({ id, turns, reducedMotion, onPhase }: {
  id: PuzzleId; turns: string[]; reducedMotion: boolean; onPhase: (phase: Phase) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<TwistyPlayer | null>(null)
  const alg = turns.join(' ')
  const previous = useRef(alg)
  useEffect(() => {
    let live = true
    import('cubing/twisty').then(({ TwistyPlayer }) => {
      if (!live || !host.current) return
      const model = new TwistyPlayer({
        puzzle: trailRound(id).playerId, visualization: '3D', background: 'none', controlPanel: 'none',
        hintFacelets: 'none', cameraLatitude: 25, cameraLongitude: 33,
        cameraDistance: id === 'pyraminx' ? 5.2 : 5.5, experimentalSetupAnchor: 'start',
        experimentalSetupAlg: previous.current,
      })
      host.current.replaceChildren(model)
      player.current = model
      onPhase('ready')
    }).catch(() => { if (live) onPhase('error') })
    return () => {
      live = false
      player.current?.pause()
      player.current?.remove()
      player.current = null
    }
  }, [id, onPhase])

  useEffect(() => {
    const model = player.current
    const before = previous.current
    previous.current = alg
    if (!model) return
    const lastSpace = alg.lastIndexOf(' ')
    const prefix = alg.substring(0, lastSpace)
    const animate = !reducedMotion && !!alg && before === prefix
    model.pause()
    model.experimentalSetupAlg = animate ? before : alg
    model.alg = animate ? alg.slice(lastSpace + 1) : ''
    model.jumpToStart({ flash: false })
    if (animate) model.play()
  }, [alg, reducedMotion])
  return <div className="cube-model trail-model" ref={host} aria-hidden="true" />
}

const scramble = applyMoves(SOLVED_STATE, FIRST_SCRAMBLE)

function Demo({ selectedPuzzleId: id, onOpenPuzzle, onCourse, onTry, reducedMotion }: Props) {
  const { t, language } = useI18n()
  const words = puzzleGuideCopy[language]
  const labels = courseLabels[language]
  const lesson = lessonCopy[language]
  const hub = journeyCopy[language]
  const index = journey.indexOf(id)
  const classic = id === '333'
  const name = hub.puzzles[index]
  const heading = guideHeading(language, id, name)
  const entry = id === '222' ? 'mini' : classic ? 'cube' : id === '444' || id === '555' ? 'big' : 'shape'
  const preview = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>(classic ? 'ready' : 'loading')
  const [chapter, setChapter] = useState(0)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [turning, setTurning] = useState(false)
  const [hint, setHint] = useState(false)
  // Each stage starts at the previous checkpoint. No saved course progress is read or changed here.
  const plan = useMemo(() => classic ? beginnerPlan(scramble) : [], [classic])
  const chapters = courseCopy[language]
  const setup = chapter === -1
  const round = trailRound(id)
  const moves = setup ? classic ? FIRST_SCRAMBLE : round.setup
    : classic ? plan[chapter].moves : round.solution
  const count = moves.length
  // Keep the cue on the moving layer until it lands.
  const position = turning ? step - 1 : step
  const done = position === count
  const nextMove = moves[position]
  const start = setup ? SOLVED_STATE : chapter === 0 ? scramble : plan[chapter - 1].state
  const state = classic ? applyMoves(start, moves.slice(0, step)) : ''
  const group = classic && !setup ? currentGroup(plan[chapter].groups, position)?.group : undefined
  const lower = (chapter >= 3 || group?.kind === 'cross') && (done || 'FRD'.includes(nextMove[0]))
  const last = !setup && (!classic || chapter === chapters.length - 1)
  const title = setup ? labels.shuffle : classic ? chapters[chapter].title : hub.sample
  const instruction = setup ? classic ? lesson.align : words.setup
    : !classic ? hub.trailTips[index]
    : group ? labels.kinds[group.kind] : chapters[chapter].goal

  function select(stage: number) {
    setHint(false)
    setPlaying(false)
    setTurning(false)
    setChapter(stage)
    setStep(0)
    if (preview.current && preview.current.getBoundingClientRect().top < 0) {
      preview.current.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' })
    }
  }

  function seek(position: number) {
    setPlaying(false)
    setTurning(!reducedMotion && position > step)
    setStep(position)
  }

  useEffect(() => {
    if (!playing || step >= count) return
    const timer = window.setTimeout(() => {
      setTurning(!reducedMotion)
      setStep(step + 1)
      if (step + 1 === count) setPlaying(false)
    }, 1450)
    return () => window.clearTimeout(timer)
  }, [playing, step, count, reducedMotion])

  useEffect(() => {
    if (!turning) return
    const timer = window.setTimeout(() => setTurning(false), classic ? 500 : 850)
    return () => window.clearTimeout(timer)
  }, [turning, classic])

  return (
    <>
      <div className="play-space guide-demo" ref={preview}>
        <div className="cube-stage">
          <div className="cube-scene">
            <StageBase />
            <div className="cube-shadow" />
            {classic ? <div className="cube-model">
              <PlayCube state={state} resetKey={chapter} reducedMotion={reducedMotion}
                guidanceMove={turning ? undefined : nextMove} targetStickers={group && locatePiece(state, group.target)}
                viewFace={lower ? 'D' : nextMove ? parseMove(nextMove)?.face : 'F'} />
            </div> : <TrailPreview id={id} reducedMotion={reducedMotion} onPhase={setPhase}
              turns={[...(setup ? [] : round.setup), ...moves.slice(0, step)]} />}
            {phase !== 'ready' && <div className="demo-placeholder" role="status">
              <PuzzleIcon id={id} />
              {phase === 'error' ? t('practice.message.initFailed', { puzzle: name }) : t('practice.status.loading')}
            </div>}
          </div>
          <small className="demo-hold"><Hand />{classic ? words.hold : lesson.drag}</small>
        </div>
        <section className="coach-sheet demo-sheet">
          <h1>{heading}</h1>
          <div className="demo-chapter">
            {!setup && classic && <GoalCube stage={chapter} />}
            <h2>{title}</h2>
            {!setup && classic && <button onClick={() => setHint(!hint)}
              title={lesson.hint} aria-label={lesson.hint} aria-expanded={hint}><Lightbulb /></button>}
          </div>
          {hint && <p className="demo-tip">{chapters[chapter].tip}</p>}
          <p>{instruction}</p>
          <div className="demo-move" aria-live="polite">
            <progress value={position} max={count} aria-label={title} />
            {done ? <strong><Check />{setup ? words.ready : last ? lesson.solved : lesson.done}</strong> : <>
              <span>{t('practice.moveOf', { current: position + 1, total: count })}</span>
              {classic ? <MoveCue move={nextMove} detailed /> : <PuzzleCue puzzle={id} move={nextMove} />}
            </>}
          </div>
          <div className="demo-controls">
            <button disabled={!step || turning} onClick={() => seek(step - 1)} aria-label={t('solution.prev')} title={t('solution.prev')}><ChevronLeft /></button>
            <button className="tile-button emerald" disabled={phase !== 'ready' || (turning && step === count)} onClick={() => {
              if (done) setStep(0)
              setPlaying(!playing)
            }}>
              {done ? <RotateCcw /> : playing ? <Pause /> : <Play fill="currentColor" />}
              {done ? words.reset : playing ? t('solution.pause') : t('solution.play')}
            </button>
            <button disabled={done || turning || phase !== 'ready'} onClick={() => seek(step + 1)}
              aria-label={t('solution.next')} title={t('solution.next')}><ChevronRight /></button>
          </div>
          <div className="demo-options">
            {!setup && <button onClick={() => select(-1)}><Shuffle />{words.start}</button>}
            {setup && <button onClick={() => select(0)}>{words.ready}<ArrowRight /></button>}
            {!setup && !last && <button onClick={() => select(chapter + 1)}>{labels.next}<ArrowRight /></button>}
            {last && <button onClick={() => classic ? onCourse() : onTry(id)}>{classic ? hub.ctas[2] : hub.try}<ArrowRight /></button>}
          </div>
        </section>
      </div>
      {classic && <section className="demo-path">
        <h2><Map />{labels.progress}</h2>
        <ol>
          {chapters.map((item, i) => (
            <li key={i}>
              <button aria-current={chapter === i ? 'step' : undefined} onClick={() => select(i)}>
                <GoalCube stage={i} /><span>{i + 1} · {item.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>}
      <section className="demo-steps">
        <h2><BookOpen />{t('stage.operationGuide')}</h2>
        <ol>
          <li>{words.entry[entry]}</li>
          <li>{words.solve}</li>
          <li>{words.follow}</li>
        </ol>
        <div>
          <button className="tile-button emerald" onClick={() => onOpenPuzzle(id)}>{hub.open}<ArrowRight /></button>
          {classic && !last && <button className="tile-button" onClick={onCourse}>{hub.ctas[2]}<ArrowRight /></button>}
        </div>
      </section>
    </>
  )
}

export default function PuzzleGuide(props: Props) {
  const { language, t } = useI18n()
  const ui = journeyCopy[language]
  return (
    <div className="puzzle-guide">
      <div role="group" aria-label={ui.menu} className="guide-puzzles">
        {journey.map((id, index) => <button key={id} aria-pressed={props.selectedPuzzleId === id}
          aria-label={language === 'en' ? t(`puzzle.${id}.shortName`) : ui.puzzles[index]}
          onClick={() => props.onSelectPuzzle(id)}>
          <PuzzleIcon id={id} />{ui.puzzles[index]}
        </button>)}
      </div>
      <Demo key={props.selectedPuzzleId} {...props} />
    </div>
  )
}
