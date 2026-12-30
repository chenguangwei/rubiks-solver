import { Camera, ImagePlus, Paintbrush, Shuffle, Undo2, WandSparkles, Hand, RotateCcw, Pipette,
  X, Grid2X2, Box, CirclePlay, ArrowLeft } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CubeNet } from './CubeNet'
import { MoveCue, MovePad } from './MoveCue'
import { SOLVED_STATE, FACE_COLORS, FACES, setSticker, validateState, type Face } from './cube'
import { useI18n } from './i18n'
import { lessonCopy } from './lessonCopy'
import { deskCopy } from './deskCopy'
import { invertMove } from './puzzles/alg'
import { parseNet } from './parser'
import { loadImageToBuffer } from './imageLoader'
import { isReachableState } from './solver'
import { applyMoves } from './solver-core'
import { renderState } from './render'

export function SolveActions({ onCamera, onImport, onManual, onSolve, onPaint, canSolve,
  busy, valid, ready, onClose, quick }: {
  onClose?: () => void
  onCamera: () => void
  onImport: () => void
  onManual: () => void
  onSolve: () => void
  onPaint: () => void
  canSolve: boolean
  busy: boolean
  valid: boolean
  ready: boolean
  quick: boolean
}) {
  const { t, language } = useI18n()
  const ui = deskCopy[language]
  return (
    <section className="solver-actions" aria-label={t('main.solveDock')}>
      {!onClose && <div className="input-tools">
        <button onClick={onCamera}><Camera />{ui.scan}</button>
        <button onClick={onPaint}><Paintbrush />{t('mode.paint')}</button>
        <button onClick={onImport}><ImagePlus />{ui.net}</button>
      </div>}
      <div className="solve-buttons">
        {onClose ? <button onClick={onClose}><ArrowLeft />{ui.back}</button> :
          !quick && <button onClick={onManual} disabled={!valid}><Hand />{ui.manual}</button>}
        <button className="tile-button emerald" onClick={onSolve} disabled={!canSolve}>
          <WandSparkles />{busy ? t('solve.solving') : !ready ? t('practice.status.loading') : quick ? ui.seeSteps : ui.solve}
        </button>
      </div>
    </section>
  )
}

// The sample uses the same parser, validation and worker as a local file.
const example = applyMoves(SOLVED_STATE, "F U' R")

export function NetImport({ onSolve, onReview, onClose }: {
  onSolve: (state: string) => void
  onReview: (state: string) => void
  onClose: () => void
}) {
  const { language } = useI18n()
  const ui = deskCopy[language]
  const [issue, setIssue] = useState<'mismatch' | 'invalidNet' | 'unreadable'>()
  const [draft, setDraft] = useState<string>()
  const [pending, setPending] = useState(false)
  const request = useRef(0)
  useEffect(() => () => { request.current++ }, [])

  async function read(file?: File) {
    const id = ++request.current
    setIssue(undefined)
    setDraft(undefined)
    setPending(true)
    try {
      const image = file ? await loadImageToBuffer(file) : renderState(example)
      if (id !== request.current) return
      const result = parseNet(image)
      if (!result.ok) return setIssue('mismatch')
      if (!validateState(result.state).ok || !isReachableState(result.state)) {
        setDraft(result.state)
        return setIssue('invalidNet')
      }
      onSolve(result.state)
    } catch {
      if (id === request.current) setIssue('unreadable')
    } finally {
      if (id === request.current) setPending(false)
    }
  }
  return <section className="net-import">
    <div className="net-example">
      <CubeNet state={draft ?? example} />
      <div>
        <p>{ui.importHint}</p>
        <button disabled={pending} onClick={() => read()}><CirclePlay />{ui.example}</button>
      </div>
    </div>
    {issue && <p className="desk-warning" role="alert">{ui[issue]}</p>}
    <div className="solve-buttons">
      {draft ? <button onClick={() => onReview(draft)}><Paintbrush />{ui.review}</button> :
        <button onClick={onClose}><ArrowLeft />{ui.back}</button>}
      <label className="tile-button emerald"><ImagePlus />{pending ? ui.importing : ui.choose}
        <input className="visually-hidden" type="file" accept="image/*" disabled={pending}
          onChange={event => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ''
            if (file) void read(file)
          }} />
      </label>
    </div>
  </section>
}

type SwatchProps = {
  state: string
  paint: Face | null
  select: (face: Face | null) => void
}
function Swatches({ state, paint, select }: SwatchProps) {
  const { language, t } = useI18n()
  return <div className="swatches" role="group" aria-label={t('scan.paintColor')}>
    {FACES.map(face => {
      const count = state.split(face).length - 1
      const color = t('face.color.' + face)
      return <button key={face} aria-pressed={paint === face} onClick={() => select(face)}
        className={count !== 9 ? 'unbalanced' : ''} title={color} aria-label={color + ' · ' + count + '/9'}>
        <i style={{ backgroundColor: FACE_COLORS[face] }} />{count}
      </button>
    })}
    <button aria-pressed={!paint} title={deskCopy[language].picker} aria-label={deskCopy[language].picker}
      onClick={() => select(null)}><Pipette /></button>
  </div>
}

export function PaintTools({ flat, toggle, undo, ...swatch }: SwatchProps & {
  flat: boolean; toggle: () => void; undo?: () => void
}) {
  const { language, t } = useI18n()
  const ui = deskCopy[language]
  return <div className="color-editor">
    <p>{!swatch.paint ? t('stage.pickerDescription') : flat ? ui.flatHint : ui.editing}</p>
    <Swatches {...swatch} />
    <div className="paint-tools">
      <button onClick={toggle}>{flat ? <Box /> : <Grid2X2 />}{flat ? ui.solid : ui.flat}</button>
      <button onClick={undo} disabled={!undo}><Undo2 />{lessonCopy[language].undo}</button>
    </div>
  </div>
}

export function PaintNet({ state, onChange }: { state: string; onChange: (cube: string) => void }) {
  const { language, t } = useI18n()
  const [paint, select] = useState<Face | null>('U')
  return (
    <div className="color-editor">
      <p>{paint ? lessonCopy[language].paint : t('stage.pickerDescription')}</p>
      <CubeNet state={state} editable onChange={index => {
        if (paint) onChange(setSticker(state, index, paint))
        else select(state[index] as Face)
      }} />
      <Swatches state={state} paint={paint} select={select} />
    </div>
  )
}

export function ManualTurns({ moves, onMove, onUndo }: {
  moves: string[]
  onMove: (move: string) => void
  onUndo: (move: string) => void
}) {
  const { t, language } = useI18n()
  const copy = lessonCopy[language]
  return (
    <section className="manual-turns" aria-label={t('controls.operation')}>
      <p>{copy.tap}</p>
      <MovePad onMove={onMove} />
      <div className="manual-log">
        <span>{t('controls.moves', { count: moves.length })}</span>
        <b className="cue-history">{moves.slice(-5).map((m, i) => <MoveCue key={i} move={m} compact />)}</b>
        <button disabled={!moves.length} onClick={() => onUndo(invertMove(moves[moves.length - 1]))}>
          <Undo2 size={16} /> {copy.undo}
        </button>
      </div>
    </section>
  )
}

export function SolveDesk({ children, route, onReset, onScramble, onClose, message, invalid, surface }: {
  children: ReactNode
  route: boolean
  onReset: () => void
  onScramble: () => void
  onClose: () => void
  message?: string
  invalid: boolean
  surface: string
}) {
  const { t, language } = useI18n()
  const ui = deskCopy[language]
  const title = route ? ui.route : surface === 'import' ? ui.net : surface === 'paint' ? t('mode.paint')
    : surface === 'manual' ? ui.manual : ui.solver
  return (
    <section className="coach-sheet solver-desk">
      <div className="desk-title">
        <h1>{title}</h1>
        {surface === 'import' ?
          <button onClick={onClose} aria-label={t('utility.close')}><X /></button> :
          <div>
            {!route && surface !== 'paint' && <button onClick={onScramble} aria-label={t('scan.randomScramble')}
              title={t('scan.randomScramble')}><Shuffle />{ui.mix}</button>}
            <button onClick={onReset} title={t('scan.reset')} aria-label={t('scan.reset')}><RotateCcw /></button>
          </div>}
      </div>
      {message && <p className={invalid ? 'desk-warning' : message === ui.ready ? 'desk-hint' : undefined} role="status">{message}</p>}
      {children}
    </section>
  )
}
