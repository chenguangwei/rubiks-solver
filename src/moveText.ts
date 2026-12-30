import type { Face } from './cube'
import type { Language } from './i18n'
import { EXTRA_LOCALES } from './locales'
import type { ParsedMove } from './moves'

// Follow the strip on the green face. A clockwise B is viewed from behind,
// looking directly at blue. F and B are the only circular arrows.
const arrows = {
  R: ['up', 'down'], L: ['down', 'up'], U: ['left', 'right'], D: ['right', 'left'],
  F: ['cw', 'ccw'], B: ['cw', 'ccw'],
} as const

type Copy = {
  faces: Record<Face, string>
  directions: Record<typeof arrows[Face][number], string>
  half: string
  rear: string
  note: string
  join: string
}

export const moveText: Record<Language, Copy> = {
  zh: {
    faces: { U: '顶层', D: '底层', R: '右层', L: '左层', F: '正面', B: '背面' },
    directions: { up: '向上转', down: '向下转', left: '向左转', right: '向右转', cw: '顺时针转', ccw: '逆时针转' },
    half: '转半圈', rear: '正对背面，', join: '',
    note: '白上绿前，从正面看上下左右。转背面时，正对蓝面看顺逆。',
  },
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].moveText,
  en: {
    faces: { U: 'Top', D: 'Bottom', R: 'Right', L: 'Left', F: 'Front', B: 'Back' },
    directions: { up: 'layer up', down: 'layer down', left: 'layer left', right: 'layer right', cw: 'clockwise', ccw: 'counterclockwise' },
    half: 'half turn', rear: 'Facing the back, turn', join: ' ',
    note: 'White on top, green in front. Read straight arrows from the front. For the back, face blue to read the turn.',
  },
  ja: {
    faces: { U: '上段', D: '下段', R: '右列', L: '左列', F: '前面', B: '背面' },
    directions: { up: '上に', down: '下に', left: '左に', right: '右に', cw: '時計回りに', ccw: '反時計回りに' },
    half: '半回転', rear: '背面を正面から見て', join: 'を',
    note: '白が上、緑が手前。直線の矢印は手前から、背面の回転は青い面を正面から見てね。',
  },
  ko: {
    faces: { U: '위층', D: '아래층', R: '오른쪽', L: '왼쪽', F: '앞면', B: '뒷면' },
    directions: { up: '위로', down: '아래로', left: '왼쪽으로', right: '오른쪽으로', cw: '시계 방향으로', ccw: '반시계 방향으로' },
    half: '반 바퀴', rear: '뒷면을 마주 보고', join: ' ',
    note: '흰색은 위, 초록색은 앞에 둬요. 직선 화살표는 앞에서, 뒷면 회전은 파란 면을 마주 보고 읽어요.',
  },
  ru: EXTRA_LOCALES.ru.moveText,
  es: EXTRA_LOCALES.es.moveText,
  pt: EXTRA_LOCALES.pt.moveText,
  de: EXTRA_LOCALES.de.moveText,
  fr: {
    faces: { U: 'Haut', D: 'Bas', R: 'Droite', L: 'Gauche', F: 'Avant', B: 'Arrière' },
    directions: { up: 'vers le haut', down: 'vers le bas', left: 'vers la gauche', right: 'vers la droite', cw: 'sens horaire', ccw: 'sens antihoraire' },
    half: 'demi-tour', rear: 'Face au dos,', join: ' ',
    note: 'Blanc en haut, vert devant. Lis les flèches droites de face. Pour le dos, place-toi face au bleu.',
  },
}

export function moveInfo({ face, turns }: ParsedMove, language: Language) {
  const copy = moveText[language]
  const label = copy.faces[face]
  if (turns === 2) return { label, arrow: 'half' as const, description: label + copy.join + copy.half }
  const arrow = arrows[face][turns === 1 ? 0 : 1]
  const subject = face === 'B' ? copy.rear + (language === 'zh' || language === 'zh-Hant' || language === 'ja' ? '' : ' ') : label + copy.join
  const description = subject + copy.directions[arrow] + (language === 'ja' ? '90°' : ' 90°')
  return { label, arrow, description }
}
