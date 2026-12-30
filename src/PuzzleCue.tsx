import { RotateCcw, RotateCw } from 'lucide-react'
import { useI18n, type Language } from './i18n'
import { EXTRA_LOCALES } from './locales'
import { MoveCue } from './MoveCue'
import { moveInfo, moveText } from './moveText'
import { parseMove } from './moves'
import type { PuzzleId } from './puzzles/types'
import { useNotation } from './themes'

type Props = { puzzle: PuzzleId; move: string }

// Order U R L B. The Skewb corners follow cubing's notation mapper:
// UBL, DRB, DLF and DBL. Read each rotation looking toward the center.
const labels: Record<Language, { corners: string[]; tips: string[]; axes: string[]; wide: string }> = {
  zh: {
    corners: ['顶角', '右角', '左角', '后角'], tips: ['顶尖', '右尖', '左尖', '后尖'],
    axes: ['左后上角轴', '右后下角轴', '左前下角轴', '左后下角轴'], wide: '两层',
  },
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].puzzleCue,
  en: {
    corners: ['Top corner', 'Right corner', 'Left corner', 'Back corner'],
    tips: ['Top tip', 'Right tip', 'Left tip', 'Back tip'],
    axes: ['Top back left axis', 'Bottom back right axis', 'Bottom front left axis', 'Bottom back left axis'],
    wide: '2 layers',
  },
  ja: {
    corners: ['上の角', '右の角', '左の角', '奥の角'], tips: ['上の先端', '右の先端', '左の先端', '奥の先端'],
    axes: ['左奥上の角軸', '右奥下の角軸', '左手前下の角軸', '左奥下の角軸'], wide: '2層',
  },
  ko: {
    corners: ['위 코너', '오른쪽 코너', '왼쪽 코너', '뒤 코너'],
    tips: ['위 꼭짓점', '오른쪽 꼭짓점', '왼쪽 꼭짓점', '뒤 꼭짓점'],
    axes: ['왼쪽 뒤 위 꼭짓점 축', '오른쪽 뒤 아래 꼭짓점 축', '왼쪽 앞 아래 꼭짓점 축', '왼쪽 뒤 아래 꼭짓점 축'],
    wide: '두 층',
  },
  ru: EXTRA_LOCALES.ru.puzzleCue,
  es: EXTRA_LOCALES.es.puzzleCue,
  pt: EXTRA_LOCALES.pt.puzzleCue,
  de: EXTRA_LOCALES.de.puzzleCue,
  fr: {
    corners: ['Coin haut', 'Coin droit', 'Coin gauche', 'Coin arrière'],
    tips: ['Pointe du haut', 'Pointe droite', 'Pointe gauche', 'Pointe arrière'],
    axes: ['Axe haut arrière gauche', 'Axe bas arrière droit', 'Axe bas avant gauche', 'Axe bas arrière gauche'],
    wide: '2 couches',
  },
}

function cue({ puzzle, move }: Props, language: Language) {
  const words = labels[language]
  const text = moveText[language]
  const pattern = puzzle === 'skewb' || puzzle === 'pyraminx'
  const index = 'URLB'.indexOf(move[0]?.toUpperCase())
  const inverse = move.endsWith("'")
  let label: string
  let degrees: number
  if (pattern && /^[URLBurlb]'?$/.test(move)) {
    const parts = puzzle === 'skewb' ? words.axes : move[0] === move[0].toLowerCase() ? words.tips : words.corners
    label = parts[index]
    degrees = 120
  } else if (!pattern && /^[URFDLB]w['2]?$/.test(move)) {
    label = text.faces[parseMove(move[0])!.face] + ' · ' + words.wide
    degrees = move.endsWith('2') ? 180 : 90
  } else {
    const parsed = !pattern && parseMove(move)
    return { description: parsed ? moveInfo(parsed, language).description : move }
  }
  const direction = degrees === 180 ? text.half : text.directions[inverse ? 'ccw' : 'cw']
  return { label, degrees, inverse, description: label + ' · ' + direction + ' ' + degrees + '°' }
}

export function PuzzleCue(props: Props & { compact?: boolean }) {
  const { language } = useI18n()
  const mode = useNotation()
  const info = cue(props, language)
  if (!info.label) return props.puzzle === 'skewb' || props.puzzle === 'pyraminx' ? <b>{props.move}</b> : <MoveCue move={props.move} />
  const Arrow = info.inverse ? RotateCcw : RotateCw
  const name = mode === 'friendly' ? info.description : info.description + ' · ' + props.move
  return (
    <b className="move-cue puzzle-cue" role="img" aria-label={name} title={info.description} data-mode={mode}>
      {mode !== 'pro' && <em className="cue-gesture" aria-hidden="true">
        <span>{info.label}</span>
        {info.degrees !== 180 && <Arrow className="cue-arrow" />}
        {!props.compact && info.degrees + '°'}
      </em>}
      {mode !== 'friendly' && <em className="cue-code">{props.move}</em>}
    </b>
  )
}

export function PuzzleKey<T extends string>({ puzzle, move, disabled, onMove }: {
  puzzle: PuzzleId; move: T
  disabled: boolean; onMove: (move: T) => void
}) {
  const { language } = useI18n()
  const mode = useNotation()
  const info = cue({ puzzle, move }, language)
  const Arrow = info.inverse ? RotateCcw : RotateCw
  return (
    <button title={info.description} aria-label={move} disabled={disabled} onClick={() => onMove(move)}>
      {move}
      {mode !== 'pro' && info.degrees === 120 && <Arrow aria-hidden="true" />}
    </button>
  )
}
