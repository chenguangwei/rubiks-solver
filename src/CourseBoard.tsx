import { appPath } from './appPath'
import { SocialButton } from './SocialShare'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Box, Camera, Check, ChevronLeft, CircleHelp, CirclePlay, Flag, Grid2X2,
  Hand, Lightbulb, ListVideo, Pause, RotateCcw, Shuffle, Trophy, Undo2, X } from 'lucide-react'
import { AssistControls } from './DirectGizmo'
import { directOperationHint } from './directTurn'
import { MoveCue, MovePad } from './MoveCue'
import { useNotation } from './themes'
import { CubeStage } from './LessonBoard'
import { CourseExample } from './CourseExample'
import { CourseTrail, GoalCube } from './CourseTrail'
import { PaintNet } from './SolveDesk'
import { CubeNet } from './CubeNet'
import CameraScanner from './CameraScanner'
import { useI18n } from './i18n'
import { lessonCopy } from './lessonCopy'
import { courseCopy } from './courseCopy'
import { courseLabels } from './courseLabels'
import { clickSound } from './clickSound'
import { FACE_COLORS, SOLVED_STATE } from './cube'
import { invertMove } from './puzzles/alg'
import { parseMove } from './moves'
import { applyMoves } from './solver-core'
import { stageSolved } from './beginner'
import { currentGroup, FIRST_SCRAMBLE, guideGroups, isCourseCube, locatePiece, readCourse,
  saveCourse, scrambleMoves, setupCourse, startCourse, STAGES, type Run } from './course'
import { Mascot } from './ThemeWorld'
import './Course.css'

type Props = { reducedMotion: boolean; sound: boolean; input?: string; paused?: boolean }
type Panel = 'compare' | 'edit' | 'restart' | 'physical' | number
type Demo = { moves: string[]; index: number; turning: boolean }

function Popup({ children, close, label }: { children: ReactNode; close: () => void; label: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useI18n()
  useEffect(() => {
    const dialog = ref.current!
    if (dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open', '')
    return () => dialog.close?.()
  }, [])
  return (
    <dialog ref={ref} className="course-popup" aria-label={label} onCancel={close}>
      <header><h2>{label}</h2><button onClick={close} aria-label={t('utility.close')}><X /></button></header>
      {children}
    </dialog>
  )
}

export function CourseBoard({ reducedMotion, sound, input, paused }: Props) {
  const { t, language } = useI18n()
  const ui = courseLabels[language]
  const chapters = courseCopy[language]
  const copy = lessonCopy[language]
  const friendly = useNotation() === 'friendly'
  const [run, setRun] = useState(readCourse)
  const [panel, setPanel] = useState<Panel | null>(input ? 'edit' : null)
  const [edit, setEdit] = useState(input ?? SOLVED_STATE)
  const [scanning, setScanning] = useState(false)
  const [demo, setDemo] = useState<Demo | null>(null)
  const [answer, setAnswer] = useState<number>()
  const [wrong, setWrong] = useState('')
  const [resetKey, setResetKey] = useState(0)
  const [soloStart, setSoloStart] = useState(false)

  const stage = run?.stage ?? -2
  const setup = stage === -1
  const finished = stage === STAGES
  const active = stage >= 0 && !finished
  const chapter = chapters[stage]
  const physical = !!run?.physical
  const solo = active && !!run?.solo
  const shuffling = setup && !physical
  const progress = run?.moves.length ?? 0
  const aligned = setup && progress === run?.setup.length
  const state = useMemo(() => run ? applyMoves(run.origin, run.moves) : SOLVED_STATE, [run])
  const passed = active && stageSolved(state, stage)
  const ready = !demo && !wrong && !passed && !shuffling && !aligned && !finished && !!run
  const anchor = run?.anchor ?? 0
  const origin = run ? applyMoves(run.origin, run.moves.slice(0, anchor)) : SOLVED_STATE
  const groups = useMemo(() => active && !solo ? guideGroups(origin, stage) : [], [active, solo, origin, stage])
  const current = currentGroup(groups, progress - anchor)
  const sequence = setup && run ? run.setup : current?.group.moves ?? []
  const offset = setup ? progress : current?.offset ?? 0
  const position = offset + (demo?.index ?? 0)
  const expected = sequence[position]
  const move = expected ? parseMove(expected) : null
  const showGuide = !solo && !shuffling && !passed && !!move
  const lowerView = active && (stage >= 3 || current?.group.kind === 'cross')
    && (!showGuide || ['F', 'R', 'D'].includes(move.face))
  const preview = demo ? applyMoves(state, demo.moves.slice(0, demo.index + Number(demo.turning))) : wrong ? applyMoves(state, wrong) : state
  const target = current?.group.target ?? []
  const kind = current?.group.kind
  const instruction = kind === 'cross' && sequence.length === 1 && (!sequence[0].endsWith('2') || sequence[0] === 'U2')
    ? chapters[0].goal : kind && ui.kinds[kind]

  useEffect(() => { saveCourse(run) }, [run])

  useEffect(() => {
    if (paused || panel !== null || !shuffling || !run) return
    const id = setTimeout(() => {
      if (reducedMotion || aligned) setRun(startCourse(applyMoves(run.origin, run.setup), false, run.solo))
      else setRun({ ...run, moves: [...run.moves, run.setup[progress]] })
    }, reducedMotion ? 0 : 530)
    return () => clearTimeout(id)
  }, [shuffling, run, progress, reducedMotion, paused, panel, aligned])

  // Demonstrations never change the saved cube. Only actual turns advance a stage.
  useEffect(() => {
    if (!demo || paused || panel !== null) return
    // Keep the cue on the moving face until its longest possible turn (480 ms) ends.
    const last = demo.index === demo.moves.length - 1
    const id = setTimeout(() => {
      if (!demo.turning) setDemo({ ...demo, turning: true })
      else if (last) setDemo(null)
      else setDemo({ ...demo, index: demo.index + 1, turning: false })
    }, demo.turning ? (last ? 1550 : 550) : (demo.index ? 1050 : 800))
    return () => clearTimeout(id)
  }, [demo, paused, panel])

  function change(next: Run | null) {
    setWrong('')
    setAnswer(undefined)
    setDemo(null)
    setRun(next)
    setPanel(null)
    setResetKey(k => k + 1)
    if (document.documentElement.scrollTop > 0) window.scrollTo(0, 0)
  }

  function turn(raw: string) {
    if (!run || !ready) return
    if (!solo && raw !== expected) {
      setWrong(raw)
      if (sound) clickSound(false)
      return
    }
    const next = { ...run, moves: [...run.moves, raw], assisted: run.assisted || (active && !solo) }
    if (sound) clickSound(active && stageSolved(applyMoves(state, raw), stage))
    setRun(next)
  }

  function back() {
    setAnswer(undefined)
    if (wrong) return setWrong('')
    if (!run || !progress) return
    setRun({ ...run, moves: run.moves.slice(0, -1), anchor: Math.min(progress - 1, anchor) })
  }

  function playGroup(single: boolean) {
    setDemo({ moves: sequence.slice(offset, single ? offset + 1 : undefined), index: 0, turning: false })
  }

  function begin(solo: boolean, real: boolean) {
    change(setupCourse(solo ? scrambleMoves() : FIRST_SCRAMBLE, real, solo))
  }

  function showEdit(cube: string) {
    setEdit(cube)
    setPanel('edit')
  }

  function modeSwitch() {
    const independent = run?.solo ?? soloStart
    return (
      <div className="course-mode">
        {[ui.guided, ui.solo].map((name, i) => (
          <button key={name} aria-pressed={independent === !!i} disabled={!!demo || !!wrong} onClick={() => {
            if (independent === !!i) return
            if (run) setRun({ ...run, solo: !!i, anchor: progress, assisted: true })
            else setSoloStart(!!i)
          }}>{name}</button>
        ))}
      </div>
    )
  }

  function demos() {
    if (wrong) return null
    return (
      <div className="course-demos">
        {demo ? (
          <button onClick={() => setDemo(null)}><Pause />{ui.demoStop}</button>
        ) : (
          <>
            <button onClick={() => playGroup(true)}><CirclePlay />{ui.demoStep}</button>
            {sequence.length - offset > 1 && (
              <button onClick={() => playGroup(false)}><ListVideo />{ui.demoGroup}</button>
            )}
          </>
        )}
      </div>
    )
  }

  function movePanel() {
    if (wrong) return (
      <div className="course-wrong" role="status">
        <p>{ui.wrong}</p>
        <button className="tile-button emerald" onClick={back} aria-label={friendly ? undefined : copy.undo + ' ' + wrong}>
          <Undo2 />{copy.undo} <MoveCue move={wrong} />
        </button>
      </div>
    )
    if (!move) return null
    return (
      <>
        <div className="course-sequence move-strip" aria-label={t('algorithm.step', { current: position + 1, total: sequence.length })}>
          {sequence.map((m, i) => <span key={i} aria-current={i === position ? 'step' : undefined}
            data-break={((kind === 'middle' && sequence.length === 9 && i === 1)
              || (kind === 'twistCorners' && i === 4)) || undefined}
            className={i < position ? 'passed' : ''}><MoveCue move={m} compact /></span>)}
        </div>
        <div className="turn-caption" aria-live="polite">
          <MoveCue move={expected} detailed />
        </div>
        {physical ? (
          <button className="tile-button emerald" disabled={!!demo} onClick={() => turn(expected)}
            aria-label={friendly ? undefined : ui.moveDone + ' · ' + expected}>
            <Check />{ui.moveDone} · <MoveCue move={expected} compact />
          </button>
        ) : (
          <>
            <div className="direct-tip-pill">
              <Hand size={15} aria-hidden="true" />
              <span>{directOperationHint(language)}</span>
            </div>
            <AssistControls>
              <div className="course-turns cue-choices">
                {[[copy.clockwise, ''], [copy.reverse, "'"], [ui.half, '2']].map(([name, suffix]) => {
                  const label = move.face + suffix
                  return <button key={label} className={'tile-button' + (label === expected ? ' emerald' : '')}
                    disabled={!!demo} onClick={() => turn(label)} aria-label={friendly ? undefined : name + ' ' + label}>
                    <MoveCue move={label} />
                  </button>
                })}
              </div>
            </AssistControls>
          </>
        )}
        {demos()}
      </>
    )
  }

  function contents() {
    if (!run) return (
      <>
        <h2>{ui.intro}</h2>
        <p className="instruction">{soloStart ? ui.soloText : ui.introText}</p>
        {modeSwitch()}
        <button className="tile-button emerald" onClick={() => begin(soloStart, false)}><Shuffle />{ui.start}</button>
        <button className="text-button" onClick={() => setPanel('physical')}><Box />{ui.take}<ArrowRight /></button>
      </>
    )
    if (finished) return (
      <>
        <Trophy className="course-trophy" size={52} />
        <h2>{run.assisted ? ui.solved : ui.won}</h2>
        <p className="instruction">{ui.final}</p>
        <SocialButton kind="puzzle" finished cube={state} title={run.assisted ? ui.solved : ui.won}
          url={new URL(appPath('/?mode=course'), location.origin).href} />
        <button className="tile-button emerald" onClick={() => begin(true, physical)}><Shuffle />{ui.soloStart}</button>
        <button className="text-button" onClick={() => { setSoloStart(false); change(null) }}>{ui.restart}</button>
      </>
    )
    if (setup) return (
      <>
        <h2>{ui.shuffle}</h2>
        <progress value={progress} max={sequence.length} />
        <b className="course-count">{progress} / {sequence.length}</b>
        {shuffling ? (
          <button className="tile-button emerald" onClick={() => change(startCourse(applyMoves(run.origin, run.setup), false, run.solo))}>
            {ui.skip}<ArrowRight />
          </button>
        ) : aligned ? (
          <>
            <CubeNet state={state} className="setup-net" />
            <button className="tile-button emerald" onClick={() => change(startCourse(state, true, run.solo))}>
              {ui.matched}<ArrowRight />
            </button>
          </>
        ) : (
          <>
            <p className="course-hint">{demo ? ui.preview : ui.hold}</p>
            {movePanel()}
          </>
        )}
      </>
    )
    if (passed) {
      const good = answer === chapter.answer
      return (
        <>
          <h2>{good ? ui.good : ui.quiz}</h2>
          <p className="quiz-question">{chapter.question}</p>
          <div className="quiz-choices">
            {chapter.choices.map((choice, i) => <button key={i} aria-pressed={answer === i}
              className={good && answer === i ? 'right' : ''} disabled={good}
              onClick={() => {
                setAnswer(i)
                if (sound) clickSound(i === chapter.answer)
              }}>{choice}{answer === i && (good ? <Check /> : <X />)}</button>)}
          </div>
          <p role="status" className="course-hint">{good ? chapter.why : answer === undefined ? chapter.goal : ui.retry + ' · ' + chapter.tip}</p>
          {good && <button className="tile-button emerald" onClick={() => change({
            ...run, origin: state, moves: [], anchor: 0, stage: stage + 1,
          })}>{stage === STAGES - 1 ? ui.check : ui.next}<ArrowRight /></button>}
        </>
      )
    }
    return (
      <>
        <header className="course-heading">
          <h2>{chapter.title}</h2>
          {modeSwitch()}
        </header>
        <div className="course-mission">
          <GoalCube stage={stage} />
          <p>{chapter.goal}</p>
          <button title={ui.why} aria-label={ui.why} onClick={() => setPanel(stage)}><CircleHelp /></button>
        </div>
        {current && (
          <div className="group-progress">
            <span>{ui.group} {current.index + 1} / {groups.length}</span>
            <progress value={current.index + offset / sequence.length} max={groups.length} />
          </div>
        )}
        {solo ? (
          <>
            <p className="course-hint">{physical ? ui.sync : ui.soloText}</p>
            {!physical && (
              <div className="direct-tip-pill">
                <Hand size={15} aria-hidden="true" />
                <span>{directOperationHint(language)}</span>
              </div>
            )}
            <AssistControls defaultOpen={physical}>
              <MovePad onMove={turn} includeHalf />
            </AssistControls>
            <div className="course-history cue-history">
              {progress} {ui.step}
              {run.moves.slice(-7).map((m, i) => <MoveCue key={i} move={m} compact />)}
            </div>
          </>
        ) : (
          <>
            <div className="course-hint" role="status">
              {demo ? ui.preview : (
                <>
                  {target.map(f => <i className="course-color" key={f} title={t('face.color.' + f)}
                    style={{ background: FACE_COLORS[f] }} />)}
                  {instruction}
                </>
              )}
            </div>
            {movePanel()}
          </>
        )}
      </>
    )
  }

  const title = panel === 'physical' ? ui.take : panel === 'compare' ? ui.compare
    : panel === 'restart' ? ui.restart : panel === 'edit' ? ui.edit : panel !== null ? chapters[panel].title : ''
  const validEdit = panel === 'edit' && isCourseCube(edit)
  const canCompare = run && !shuffling && !demo && !wrong
  return (
    <>
      <div className="play-space course-space">
        <CubeStage state={preview} reducedMotion={reducedMotion} onMove={ready && !physical ? turn : undefined}
          key={demo ? 'preview' : 'play'} resetKey={resetKey} celebrate={passed || finished}
          guidanceMove={showGuide && !wrong && !demo?.turning ? expected : undefined}
          viewFace={lowerView ? 'D' : showGuide ? move.face : 'F'}
          targetStickers={showGuide ? locatePiece(preview, target) : undefined}
          viewAction={canCompare
            ? <button className="compare-button" onClick={() => setPanel('compare')}><Grid2X2 />{ui.compare}</button>
            : false}
          focus={{
            title: active ? `${copy.level} ${stage + 1} / ${STAGES}` : ui.nav,
            moveCount: progress,
            solved: passed || finished,
            statusBanner: wrong ? ui.wrong : showGuide && expected ? <MoveCue move={expected} detailed /> : undefined,
            onUndo: back,
            canUndo: !demo && Boolean(progress || wrong),
          }}
        />
        <section className="coach-wrap course-wrap">
          <div className="coach-sheet course-sheet">
            <Mascot mood={passed || finished ? 'win' : wrong ? 'oops' : demo ? 'hint' : 'idle'} />
            <div className="lesson-badge">
              {physical ? <Box /> : <Flag fill="currentColor" />}
              {active ? `${copy.level} ${stage + 1} / ${STAGES}` : ui.nav}
            </div>
            {contents()}
          </div>
          {run && !finished && !shuffling && (
            <div className="course-tools">
              <button onClick={back} disabled={!!demo || (!progress && !wrong)}
                aria-label={!friendly && physical && progress > 0
                  ? t('solution.prev') + ' · ' + invertMove(run.moves[progress - 1]) : undefined}>
                <ChevronLeft />{t('solution.prev')}
                {physical && progress > 0 && <> · <MoveCue move={invertMove(run.moves[progress - 1])} compact /></>}
              </button>
              {active && <button disabled={!!demo} onClick={() => setPanel(stage)}><Lightbulb />{ui.trick}</button>}
              <button disabled={!!demo} onClick={() => setPanel('restart')} aria-label={ui.restart} title={ui.restart}><RotateCcw /></button>
            </div>
          )}
        </section>
      </div>
      <CourseTrail stage={stage} inspect={setPanel} />
      {panel !== null && (
        <Popup label={title} close={() => setPanel(null)}>
          {typeof panel === 'number' ? (
            <>
              <div className="course-mission">
                <GoalCube stage={panel} /><p>{chapters[panel].goal}</p>
              </div>
              <p>{chapters[panel].tip}</p>
              <CourseExample stage={panel} reducedMotion={reducedMotion} />
              <p className="course-hold">{ui.hold}</p>
            </>
          ) : panel === 'physical' ? (
            <>
              <p>{ui.hold}</p>
              <p>{ui.follow}</p>
              <button className="tile-button emerald" onClick={() => begin(soloStart, true)}><Shuffle />{ui.fromSolved}</button>
              <button className="tile-button" onClick={() => showEdit(SOLVED_STATE)}><Box />{ui.already}</button>
            </>
          ) : panel === 'restart' && run ? (
            <>
              <p>{ui.saveWarning}</p>
              {active && !physical && <button className="tile-button" onClick={() => change({
                ...run, anchor: 0, moves: [],
              })}>{ui.retryStage}</button>}
              <button className="tile-button emerald" onClick={() => change(null)}>{ui.restart}</button>
            </>
          ) : panel === 'compare' ? (
            <>
              <p>{ui.compareText}</p>
              <CubeNet state={state} />
              <button className="tile-button" onClick={() => showEdit(state)}>{ui.fix}</button>
            </>
          ) : (
            <>
              <p>{ui.editText} {(run?.solo ?? soloStart) ? ui.sync : ui.follow}</p>
              <button className="text-button" onClick={() => setScanning(true)}><Camera />{t('scan.photoSolve')}</button>
              <PaintNet state={edit} onChange={setEdit} />
              {!validEdit && <p role="alert">{ui.invalid}</p>}
              {edit === SOLVED_STATE && <p>{copy.solved}</p>}
              <button className="tile-button emerald" disabled={!validEdit || edit === SOLVED_STATE}
                onClick={() => change({
                  ...startCourse(edit, true, run?.solo ?? soloStart),
                  assisted: !!run?.assisted && active,
                })}>{ui.use}<ArrowRight /></button>
            </>
          )}
        </Popup>
      )}
      {scanning && <CameraScanner onCancel={() => setScanning(false)} onComplete={cube => {
        setScanning(false)
        setEdit(cube)
      }} />}
    </>
  )
}
