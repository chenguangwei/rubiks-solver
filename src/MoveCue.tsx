import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, RotateCw } from 'lucide-react'
import { FACE_COLORS, FACES } from './cube'
import { useI18n } from './i18n'
import { moveInfo, moveText } from './moveText'
import { parseMove } from './moves'
import { useNotation } from './themes'
import './MoveCue.css'

const icons = { up: ArrowUp, down: ArrowDown, left: ArrowLeft, right: ArrowRight, cw: RotateCw, ccw: RotateCcw }

type CueProps = {
  move: string
  compact?: boolean
  detailed?: boolean
  omitCode?: boolean
}

/** Use a full sentence for the current move, or a color and arrow in a sequence. */
export function MoveCue({ move, compact, detailed, omitCode }: CueProps) {
  const { language } = useI18n()
  const mode = useNotation()
  const parsed = parseMove(move)
  if (!parsed) return <b>{move}</b>
  const { label, arrow, description } = moveInfo(parsed, language)
  const Icon = arrow === 'half' ? null : icons[arrow]
  const code = mode === 'pro' || (mode === 'dual' && !omitCode)
  return (
    <b className="move-cue" data-mode={mode} data-move={move} data-direction={arrow}
      data-size={detailed ? 'detail' : compact ? 'compact' : 'normal'}
      title={description} role="img" aria-label={code ? description + ' · ' + move : description}>
      {mode !== 'pro' && (
        <em className="cue-gesture" aria-hidden="true">
          <i className="cue-dot" style={{ backgroundColor: FACE_COLORS[parsed.face] }} />
          {(detailed || !compact || mode === 'friendly') && <em className="cue-label">{detailed ? description : label}</em>}
          {Icon ? <Icon className="cue-arrow" /> : !detailed && <i className="cue-half" />}
        </em>
      )}
      {code && <em className="cue-code">{move}</em>}
    </b>
  )
}

/** One column per face, with the visible direction and its inverse aligned. */
export function MovePad({ onMove, includeHalf = false }: { onMove: (move: string) => void; includeHalf?: boolean }) {
  const { language } = useI18n()
  const mode = useNotation()
  const copy = moveText[language]
  return (
    <>
      <div className="move-pad" data-mode={mode}>
        {mode !== 'pro' && FACES.map(face => (
          <b key={face} aria-hidden="true">
            <i style={{ backgroundColor: FACE_COLORS[face] }} />{copy.faces[face]}
          </b>
        ))}
        {(includeHalf ? ['', "'", '2'] : ['', "'"]).map(suffix => FACES.map(face => {
          const move = face + suffix
          const { description } = moveInfo(parseMove(move)!, language)
          return (
            <button key={move} onClick={() => onMove(move)} title={description}
              aria-label={mode === 'friendly' ? description : move} aria-description={description}>
              <MoveCue move={move} compact />
            </button>
          )
        }))}
      </div>
      {mode !== 'pro' && <p className="move-pad-note">{copy.note}</p>}
    </>
  )
}
