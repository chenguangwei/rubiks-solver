import type { Language } from './i18n'
import { EXTRA_LOCALES, type AddedLanguage } from './locales'
import { SOLVED_STATE } from './cube'
import { invertMoves } from './puzzles/alg'
import { applyMoves } from './solver-core'

// All names refer to the centers, even when the camera moves. Hold white up
// and green in front. The bottom-front edge always touches the green face.
const line = "F L D L' D' F'"
const elbow = line + ' ' + line
const swapFrontRight = "L D L' D L D2 L' D"
const swapBackLeft = "R D R' D R D2 R' D"
const keepFrontRight = "D F D' B' D F' D' B"
const keepFrontLeft = "D L D' R' D L' D' R"
const twistPair = "R U R' U' R U R' U'"
const twistTwice = twistPair + ' ' + twistPair

// 'after' defines the rest of a known solve, beyond the demonstrated moves.
// Inverting both parts lets a demo stop at an intermediate goal like the daisy.
type BaseLanguage = 'zh' | 'en' | 'ja' | 'ko' | 'fr'

const cases: (Record<BaseLanguage, string> & { formula: string; after?: string })[][] = [
  [
    {
      formula: 'F', after: 'F2 R2 B2 L2',
      zh: '收集花瓣时，白棱在前右两面之间，白色朝右。底面靠前的格子还没白，就把它转下去。',
      en: 'Making the daisy? If white faces right on the front-right edge and the bottom-front petal is free, turn it down.',
      ja: '花を作るとき、前と右の間のエッジで白が右向き。底面の手前が白でなければ、そこへ下ろす。',
      ko: '꽃잎을 모을 때 앞면과 오른면 사이 조각의 흰색이 오른쪽을 향하면, 아랫면 앞쪽이 비어 있을 때 내려요.',
      fr: 'Pour la fleur, le blanc de l’arête avant droite regarde à droite. Si la place en bas à l’avant est libre, fais-le descendre.',
    },
    {
      formula: 'D F2', after: 'R2 B2 L2',
      zh: '小白花拼好了。白绿棱在底层左边，白色朝下。先让绿色对准绿心，再翻上去。',
      en: 'Daisy complete and the white-green edge is on the bottom left, white down? Line up green, then lift it.',
      ja: '花が完成し、白緑のエッジが下段の左で白が下向き。緑を緑の中心に合わせてから上げる。',
      ko: '꽃이 완성됐고 흰색과 초록색 조각이 아래층 왼쪽에서 흰색이 아래를 향해요. 초록색을 중심에 맞춘 뒤 올려요.',
      fr: 'La fleur est prête. L’arête blanche et verte est en bas à gauche, blanc en dessous. Aligne le vert, puis remonte l’arête.',
    },
    {
      formula: 'F2', after: 'R2 B2 L2',
      zh: '白绿棱的白色朝下，绿色就在绿心正下方。前面转半圈，白棱就到顶面。',
      en: 'White faces down and green is directly below the green center. Turn the front halfway to lift the edge.',
      ja: '白が下向きで、緑が緑の中心の真下にある。前面を半回転して上げる。',
      ko: '흰색은 아래를 향하고 초록색은 초록 중심 바로 아래에 있어요. 앞면을 반 바퀴 돌려 올려요.',
      fr: 'Le blanc est dessous et le vert juste sous le centre vert. Un demi-tour de la face avant remonte l’arête.',
    },
  ],
  [
    {
      formula: "R' D' R",
      zh: '白绿红角在右前下方，白色朝右、绿色朝前。从右面送入顶层。',
      en: 'White-green-red corner at bottom front right, white facing right and green facing front. Insert from the right.',
      ja: '右手前下に白緑赤の角。白は右、緑は手前を向いている。右側から入れる。',
      ko: '오른쪽 앞 아래의 흰색·초록색·빨간색 코너에서 흰색은 오른쪽, 초록색은 앞쪽이에요. 오른면부터 돌려요.',
      fr: 'Coin blanc, vert et rouge en bas devant à droite. Blanc à droite et vert devant. Commence par la droite.',
    },
    {
      formula: "F D F'",
      zh: '白绿红角在右前下方，白色朝前、红色朝右。从前面送入顶层。',
      en: 'White-green-red corner at bottom front right, white facing front and red facing right. Insert from the front.',
      ja: '右手前下に白緑赤の角。白は手前、赤は右を向いている。前面から入れる。',
      ko: '오른쪽 앞 아래의 흰색·초록색·빨간색 코너에서 흰색은 앞쪽, 빨간색은 오른쪽이에요. 앞면부터 돌려요.',
      fr: 'Coin blanc, vert et rouge en bas devant à droite. Blanc devant et rouge à droite. Commence par l’avant.',
    },
    {
      formula: "R' D2 R D R' D' R",
      zh: '白绿红角在右前下方，白色朝下。先把白色转到侧面，再送上去。',
      en: 'White-green-red corner at bottom front right, white facing down. Bring white to the side, then insert.',
      ja: '右手前下に白緑赤の角。白が下向きなら、白を横に向けてから上げる。',
      ko: '오른쪽 앞 아래의 흰색·초록색·빨간색 코너에서 흰색이 아래를 향해요. 흰색을 옆으로 돌린 뒤 올려요.',
      fr: 'Coin blanc, vert et rouge en bas devant à droite, blanc dessous. Fais passer le blanc sur le côté avant de le remonter.',
    },
  ],
  [
    {
      formula: "D' R' D R D F D' F'",
      zh: '绿色在绿心正下方，红色朝下。把这条棱送到前面中排右边。',
      en: 'Green just below the green center, red facing down. Insert to the right of the green center.',
      ja: '緑の中心の真下に緑、下向きが赤。緑の中心の右に入れる。',
      ko: '초록 중심 바로 아래에 초록색이 있고 빨간색은 아래를 향해요. 초록 중심 오른쪽에 넣어요.',
      fr: 'Vert juste sous le centre vert et rouge dessous. Insère l’arête à droite du centre vert.',
    },
    {
      formula: "D L D' L' D' F' D F",
      zh: '绿色在绿心正下方，橙色朝下。把这条棱送到前面中排左边。',
      en: 'Green just below the green center, orange facing down. Insert to the left of the green center.',
      ja: '緑の中心の真下に緑、下向きがオレンジ。緑の中心の左に入れる。',
      ko: '초록 중심 바로 아래에 초록색이 있고 주황색은 아래를 향해요. 초록 중심 왼쪽에 넣어요.',
      fr: 'Vert juste sous le centre vert et orange dessous. Insère l’arête à gauche du centre vert.',
    },
    {
      formula: "D F D' F' D' R' D R",
      zh: '红色在右面红心正下方，绿色朝下。从右面送进红绿两心之间。',
      en: 'Red just below the red center on the right, green facing down. Insert between the red and green centers.',
      ja: '右面の赤の中心の真下に赤、下向きが緑。赤と緑の中心の間に入れる。',
      ko: '오른면의 빨간 중심 바로 아래에 빨간색이 있고 초록색은 아래를 향해요. 빨간 중심과 초록 중심 사이에 넣어요.',
      fr: 'Rouge juste sous le centre rouge à droite et vert dessous. Insère l’arête entre les centres rouge et vert.',
    },
  ],
  [
    {
      formula: "B R D R' D' B'", after: elbow,
      zh: '四条棱都没有黄色朝下。先把黄点变成直角，让黄色朝下的两条棱靠后、靠右。',
      en: 'No yellow edges face down. Turn the dot into an L with yellow underneath at the back and right.',
      ja: '黄色が下を向くエッジはゼロ。点から、奥と右の黄色が下を向くL字を作る。',
      ko: '아래를 향한 노란 모서리가 없어요. 점을 뒤쪽과 오른쪽이 노란색인 ㄱ자 모양으로 만들어요.',
      fr: 'Aucune arête jaune vers le bas. Transforme le point en angle avec du jaune dessous à l’arrière et à droite.',
    },
    {
      formula: elbow,
      zh: '底面只有靠后和靠右的两条棱是黄色。前六步变成左右横线，再做一遍就成十字。',
      en: 'Only the back and right edges show yellow underneath. The first six turns make a left-right line. Repeat for the cross.',
      ja: '底面の奥と右のエッジだけが黄色。最初の6手で左右の横線にし、もう一度で十字を作る。',
      ko: '아랫면의 뒤쪽과 오른쪽 모서리만 노란색이에요. 처음 여섯 수로 좌우 가로줄을 만들고 한 번 더 해서 십자를 만들어요.',
      fr: 'Seules les arêtes arrière et droite montrent du jaune dessous. Les six premiers gestes forment une ligne gauche-droite. Répète pour la croix.',
    },
    {
      formula: line,
      zh: '底面只有左右两条棱是黄色，横线连接橙面和红面。做一遍就成十字。',
      en: 'Only the left and right edges show yellow underneath. The line runs from orange to red. Do this once for the cross.',
      ja: '底面の左と右のエッジだけが黄色。オレンジから赤へ横線ができたら、1回で十字になる。',
      ko: '아랫면의 왼쪽과 오른쪽만 노란색이고 가로줄이 주황면과 빨간 면을 이어요. 한 번 하면 십자가 돼요.',
      fr: 'Seules les arêtes gauche et droite montrent du jaune dessous. La ligne va de l’orange au rouge. Fais la suite une fois pour la croix.',
    },
  ],
  [
    {
      formula: "D'", after: swapFrontRight + ' ' + swapBackLeft,
      zh: '左右已对齐，前后两条黄棱互换了。先转底层，接着分别交换前右、后左两对。',
      en: 'Left and right match, front and back are swapped. Turn the bottom, then swap front with right and back with left.',
      ja: '左右が合い、手前と奥が逆。底面を回してから手前と右、奥と左をそれぞれ交換する。',
      ko: '좌우는 맞고 앞뒤가 바뀌었어요. 아랫면을 돌린 뒤 앞과 오른쪽, 뒤와 왼쪽을 차례로 맞바꿔요.',
      fr: 'Gauche et droite sont alignées, avant et arrière sont inversées. Tourne le bas, puis échange avant et droite, puis arrière et gauche.',
    },
    {
      formula: swapFrontRight,
      zh: '绿心下是红色，红心下是绿色。交换前面和右面的两条黄棱。',
      en: 'Red below the green center and green below red. Swap the front and right yellow edges.',
      ja: '緑の中心の下が赤、赤の下が緑。手前と右の黄色いエッジを交換する。',
      ko: '초록 중심 아래가 빨간색이고 빨간 중심 아래가 초록색이에요. 앞쪽과 오른쪽 노란 모서리를 맞바꿔요.',
      fr: 'Rouge sous le centre vert et vert sous le rouge. Échange les arêtes jaunes avant et droite.',
    },
    {
      formula: swapBackLeft,
      zh: '蓝心下是橙色，橙心下是蓝色。交换后面和左面的两条黄棱。',
      en: 'Orange below the blue center and blue below orange. Swap the back and left yellow edges.',
      ja: '青の中心の下がオレンジ、オレンジの下が青。奥と左の黄色いエッジを交換する。',
      ko: '파란 중심 아래가 주황색이고 주황 중심 아래가 파란색이에요. 뒤쪽과 왼쪽 노란 모서리를 맞바꿔요.',
      fr: 'Orange sous le centre bleu et bleu sous l’orange. Échange les arêtes jaunes arrière et gauche.',
    },
  ],
  [
    {
      formula: keepFrontRight, after: keepFrontLeft,
      zh: '底层四角都没在正确位置。先轮换一次，再找三色和周围中心相符的角。',
      en: 'No bottom corner is in its place. Cycle three once, then find a corner whose three colors match its centers.',
      ja: '下段の角が全部違う位置にある。まず3個を循環させて、周囲の中心と3色が合う角を探す。',
      ko: '아래층 코너가 모두 제자리가 아니에요. 세 코너를 한 번 순환시킨 뒤 세 색이 주변 중심과 맞는 코너를 찾아요.',
      fr: 'Aucun coin du bas n’est à sa place. Fais un cycle, puis cherche un coin dont les trois couleurs correspondent aux centres.',
    },
    {
      formula: keepFrontRight,
      zh: '只有右前下角位置对。它不动，左前角去左后，左后去右后，右后去左前。还没对齐就再做一次。',
      en: 'Only bottom front right is in place. It stays fixed. Front left goes to back left, then back right, then front left. Repeat if needed.',
      ja: '右手前下だけが正しい位置。そこを固定して、左手前→左奥→右奥→左手前と移す。必要ならもう一度。',
      ko: '오른쪽 앞 아래만 제자리예요. 이 코너를 고정하고 왼쪽 앞 → 왼쪽 뒤 → 오른쪽 뒤 → 왼쪽 앞 순서로 옮겨요. 필요하면 한 번 더 해요.',
      fr: 'Seul le coin avant droit du bas est en place. Il reste fixe. Les autres suivent le cycle avant gauche → arrière gauche → arrière droit → avant gauche. Répète au besoin.',
    },
    {
      formula: keepFrontLeft,
      zh: '只有左前下角位置对。它不动，右前角去左后，左后去右后，右后去右前。必要时再做一次。',
      en: 'Only bottom front left is in place. It stays fixed. The other corners cycle front right → back left → back right → front right. Repeat if needed.',
      ja: '左手前下だけが正しい位置。そこを固定して、右手前→左奥→右奥→右手前と移す。必要ならもう一度。',
      ko: '왼쪽 앞 아래만 제자리예요. 이 코너를 고정하고 오른쪽 앞 → 왼쪽 뒤 → 오른쪽 뒤 → 오른쪽 앞 순서로 옮겨요. 필요하면 한 번 더 해요.',
      fr: 'Seul le coin avant gauche du bas est en place. Il reste fixe. Les autres suivent le cycle avant droit → arrière gauche → arrière droit → avant droit. Répète au besoin.',
    },
  ],
  [
    {
      formula: twistPair, after: 'D ' + twistTwice + ' D D D',
      zh: '右前下角的黄色朝右。做完这八步，黄色就会朝下。暂时别修上层。',
      en: 'Yellow faces right on the bottom front right corner. Finish all eight moves to turn yellow down. Leave the upper layers alone.',
      ja: '右手前下の黄色が右向き。8手すべてで下向きになる。上の層はまだ直さない。',
      ko: '오른쪽 앞 아래 코너의 노란색이 오른쪽을 향해요. 여덟 수를 마치면 아래를 향해요. 윗부분은 아직 고치지 마세요.',
      fr: 'Le jaune du coin avant droit du bas regarde à droite. Fais les huit gestes pour le tourner vers le bas. Laisse les étages du haut tels quels.',
    },
    {
      formula: twistTwice, after: 'D ' + twistPair + ' D D D',
      zh: '右前下角的黄色朝前。连续做两组八步，中间不要转底层。',
      en: 'Yellow faces front on the bottom front right corner. Do two sets of eight moves without turning the bottom between sets.',
      ja: '右手前下の黄色が手前向き。途中で底面を回さず、8手ずつ2セット行う。',
      ko: '오른쪽 앞 아래 코너의 노란색이 앞을 향해요. 여덟 수씩 두 세트를 하는 동안 아랫면을 돌리지 마세요.',
      fr: 'Le jaune du coin avant droit du bas regarde devant. Fais deux séries de huit gestes sans tourner le bas entre les séries.',
    },
    {
      formula: 'D', after: twistTwice + ' D D D',
      zh: '右前下角的黄色已朝下。只转底层，把左前角带到右前。四角转正后，再转底层对齐侧色。',
      en: 'Yellow faces down at bottom front right. Turn only the bottom to bring front left to front right. Once all four face down, align the sides.',
      ja: '右手前下の黄色が下向き。底面だけを回し、左手前を右手前に移す。4個とも下向きになったら底面を回して側面をそろえる。',
      ko: '오른쪽 앞 아래의 노란색이 아래를 향해요. 아랫면만 돌려 왼쪽 앞 코너를 오른쪽 앞으로 보내요. 네 코너가 모두 아래를 향하면 옆면 색을 맞춰요.',
      fr: 'Le jaune du coin avant droit est dessous. Tourne seulement le bas pour amener le coin avant gauche à droite. Les quatre jaunes dessous, aligne les côtés.',
    },
  ],
]

export function exampleState(stage: number, example: number): string {
  const { formula, after } = cases[stage][example]
  const moves = after ? formula + ' ' + after : formula
  return applyMoves(SOLVED_STATE, invertMoves(moves.split(' ')))
}

function localize(language: BaseLanguage) {
  return cases.map(stage => stage.map(entry => ({ when: entry[language], formula: entry.formula })))
}

function localizeAdded(language: AddedLanguage) {
  const texts = EXTRA_LOCALES[language].coursePatterns
  return cases.map((stage, stageIndex) =>
    stage.map((entry, exampleIndex) => ({ when: texts[stageIndex][exampleIndex], formula: entry.formula })),
  )
}

export const coursePatterns: Record<Language, { when: string; formula: string }[][]> = {
  zh: localize('zh'),
  'zh-Hant': localizeAdded('zh-Hant'),
  en: localize('en'),
  ja: localize('ja'),
  ko: localize('ko'),
  ru: localizeAdded('ru'),
  es: localizeAdded('es'),
  pt: localizeAdded('pt'),
  de: localizeAdded('de'),
  fr: localize('fr'),
}
