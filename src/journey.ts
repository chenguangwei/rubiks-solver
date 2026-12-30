import type { Language } from './i18n'
import { EXTRA_LOCALES } from './locales'
import { getPuzzleDefinition } from './puzzles/catalog'
import type { PuzzleId } from './puzzles/types'
import { readPreference } from './themes'
import { invertMoves } from './puzzles/alg'

export type PlayPage = 'learn' | 'course' | 'party' | 'daily' | 'blind' | 'lantern' | 'trail' | 'scan'
export type TeamPage = 'party' | 'blind' | 'lantern'

// Start with corners and simple turns. Leave wide, two-layer moves for last.
export const journey: PuzzleId[] = ['222', '333', 'pyraminx', 'skewb', '444', '555']
export const routes: Record<PuzzleId, string[]> = {
  '222': ['R'],
  '333': ['U', "R'"],
  pyraminx: ["U'", 'R'],
  skewb: ['R', "U'"],
  '444': ['Rw', "U'"],
  '555': ["Uw'", 'R', "Rw'"],
}
export function trailRound(id: PuzzleId) {
  const solution = routes[id]
  const setup = invertMoves(solution)
  const playerId = id === 'pyraminx' || id === 'skewb' ? id
    : ({ '222': '2x2x2', '333': '3x3x3', '444': '4x4x4', '555': '5x5x5' } as const)[id]
  return { setup, solution, playerId }
}
export function journeyPath(id: PuzzleId, play: boolean) {
  return play ? '/?mode=trail&cube=' + id : id === '333' ? '/?mode=solve' : getPuzzleDefinition(id).route
}
export function initialTrail() {
  const id = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('cube')
  return journey.find(p => p === id) ?? journey[0]
}

export function readStamps() {
  return journey.filter(id => readPreference('stamp:' + id, ['won']))
}

const zh = {
  learn: '入门练习', course: '学会复原', party: '一起玩', solve: '魔方求解', guide: '指南',
  puzzles: ['二阶', '三阶', '金字塔', '斜转', '四阶', '五阶'],
  modes: ['图案接力', '双人盲盒', '多人拼灯会'], games: '合作玩法',
  family: '魔方图鉴', trail: '六种魔方闯关', try: '玩一关', open: '去求解', solved: '收集成功！', all: '六种魔方集齐了！',
  next: '下一种魔方', retry: '重新挑战', start: '开始闯关', back: '回到入门练习',
  lesson: '新手第一转', swipe: '滑动白块或点按钮', action: '沿箭头向上滑动金框里的白块，补齐顶面的白色十字。',
  gesture: '滑外层转动，拖中心换视角', goal: '目标', practice: '实物跟练',
  trailIntro: '记住打乱顺序，再倒着转回来。', show: '重看打乱', last: '最后一步', yourTurn: '选出反方向', wrong: '试试另一个方向。', setup: '打乱中',
  trailTips: ['二阶只有角块。找找右边那一列。', '看最后转动的那一层，先把它转回去。', '沿顶点的轴转动。每步转 120°。', '沿对角线的轴转动，一次带动半颗魔方。', '宽转要把相邻两层一起转。', '注意区别单层和双层。只把最后一步倒过来。'],
  menu: '选择手里的魔方', progress: '我的图鉴', newGame: '换个玩法', more: '更多玩法', finish: '点亮整本图鉴，试试和朋友合作。',
  paths: ['找到白块', '判断方向', '从头复原'], examples: '魔方怎么转？先试这三步',
  exampleTitles: ['白色十字还缺哪一块？', '顶面全白，为什么还没好？', '怎么把六面都拼好？'],
  notes: ['看白色中心旁的四个位置。右边空了一格，正面右侧正好有一块白色。', '一层转错，顶面的颜色仍然一样。把眼睛移到侧面，看看第一排和中间一排。', '先拼白色十字和四个白色角块，再补上中层的棱块。最后分开处理黄色的朝向和位置。'],
  hints: ['为什么不找白色的角块？', '向哪边转能对齐绿色？', '手里的魔方已经打乱了怎么办？'],
  answers: ['十字用四个有两种颜色的棱块。角块有三种颜色，等十字对齐后再放进去。', '从正面看，顶层向左转四分之一圈。绿色这一排会移到绿色中心的正上方。', '在完整复原中选择拿起真魔方，录入现在的六面。每跟转一步就对照一次，必要时重新校对。'],
  ctas: ['试试白色十字', '自己对齐顶层', '开始七关复原'], play: '看这一步', undo: '转回去', mode: '从第一转到独立复原',
  partyLine: '一个人猜方向，两个人开盲盒，或一起点亮十二盏灯。', sample: '看看怎么转',
  meta: ['在线学魔方与三阶入门游戏', '三阶魔方七关复原教程', '魔方图案接力', '每日魔方挑战', '双人魔方盲盒', '多人魔方拼灯会', '六种魔方记忆闯关'],
  teamText: ['从一步开始，按目标拼出六种图案。可在真魔方上跟练。', '一人观察目标并选贴纸，另一人找出转法，四轮后合成星座作品。', '轮流完成小挑战，用十二盏灯拼成全队的灯会作品。'],
  shareNote: '同一台设备可以轮流操作。异地可传递最新的接力码，通关后保存作品或分享链接。',
}
const en: typeof zh = {
  learn: 'Learn', course: 'Full solve', party: 'Party', solve: 'Cube Solver', guide: 'Guide',
  puzzles: ['2×2', '3×3', 'Pyraminx', 'Skewb', '4×4', '5×5'],
  modes: ['Patterns', 'Mystery duo', 'Lantern festival'], games: 'Play together',
  family: 'Puzzle collection', trail: 'Six puzzle trail', try: 'Try a round', open: 'Open solver', solved: 'Stamp earned!', all: 'All six collected!',
  next: 'Next puzzle', retry: 'Play again', start: 'Start the trail', back: 'Back to lessons',
  lesson: 'Your first turn', swipe: 'Swipe or tap a button', action: 'Slide the white tile outlined in gold up to finish the cross on top.',
  gesture: 'Swipe a layer. Drag the center to look around.', goal: 'Goal', practice: 'Real cube',
  trailIntro: 'Watch the scramble, then undo it from the end.', show: 'Replay scramble', last: 'Last turn', yourTurn: 'Choose the reverse', wrong: 'Try the other way.', setup: 'Scrambling',
  trailTips: ['Only corners here. Look at the right column.', 'Undo the most recent layer first.', 'Turn 120° around the axis of a tip.', 'Turn half the cube around a corner axis.', 'A wide turn moves two layers together.', 'Distinguish a single layer from a wide turn.'],
  menu: 'Which puzzle do you have?', progress: 'My collection', newGame: 'Try another game', more: 'More games', finish: 'Your collection is complete. Team up with a friend.',
  paths: ['Find an edge', 'Check the sides', 'Full solve'], examples: '3×3 Rubik’s Cube Examples: See Every Move in 3D',
  exampleTitles: ['Step 1: Finish the White Cross in One Turn', 'Step 2: Align Top-Layer Edges and Centers', 'Step 3: Solve All Six Faces in 7 Beginner Stages'],
  notes: ['Look next to the white center. The gap is on the right. A white tile on the front can fill it.', 'A turn can leave the top white. Compare the top row on each side to the center just below.', 'Build the white cross, insert its corners and finish the middle edges. Then sort the yellow pieces by orientation and position.'],
  hints: ['Why not use a white corner?', 'Which way brings green to the front?', 'Already holding a scrambled cube?'],
  answers: ['The cross uses four edges, each with two colors. The three-color corners come later.', 'Turn the top layer left a quarter turn. The green strip lands above its center.', 'Choose a physical cube in the full course and enter all six faces. Match the diagram after each turn.'],
  ctas: ['Try the white cross', 'Align the top row', 'Start seven stages'], play: 'See this turn', undo: 'Reverse it', mode: 'From your first turn to a full solve',
  partyLine: 'Match a pattern, find clues in pairs or light twelve lanterns together.', sample: 'See an example',
  meta: ["Online 3x3 Rubik's Cube Solver", "3x3 Rubik's Cube Beginner Course (7 Stages)", 'Cube Pattern Relay Game', "Daily 3x3 Rubik's Cube Challenge", 'Mystery Duo Cube Game', 'Cooperative Cube Lantern Game', 'Six Twisty Puzzle Memory Trail'],
  teamText: ['Match six patterns in one to six moves or copy them on a real cube.', 'Choose a clue for your partner, then swap roles. Four rounds make a shared constellation.', 'Take turns solving short puzzles to light all twelve lanterns in your group picture.'],
  shareNote: 'Pass one device or share the latest code. Save the finished artwork or send a link.',
}
const ja: typeof zh = {
  learn: '入門', course: '全面を完成', party: 'みんなで', solve: '解き方', guide: 'ガイド',
  puzzles: ['2×2', '3×3', 'ピラミンクス', 'スキューブ', '4×4', '5×5'],
  modes: ['模様リレー', 'ふたりの宝箱', '灯籠まつり'], games: '協力プレイ',
  family: 'キューブ図鑑', trail: '6つのパズル', try: '遊んでみる', open: '解法を開く', solved: 'スタンプ獲得！', all: '全種類達成！',
  next: '次のパズル', retry: 'もう一度', start: 'はじめる', back: '入門に戻る',
  lesson: 'はじめの一手', swipe: 'スワイプかボタンで', action: '金色のわくの白いマスを上に動かして、上の十字を完成させよう。',
  gesture: '外側を回すか中央をドラッグ', goal: '目標', practice: '実物で練習',
  trailIntro: '混ぜ方を見て、最後から順番に戻そう。', show: '混ぜ方を再生', last: '直前の手', yourTurn: '逆向きを選ぼう', wrong: '反対に回そう。', setup: '混ぜています',
  trailTips: ['角だけのキューブ。右列を見よう。', '最後に動いた面から戻そう。', '頂点の軸で120度回すよ。', '対角線を軸に半分を回すよ。', '2層をまとめて回そう。', '1層と2層の違いに注意しよう。'],
  menu: 'キューブを選択', progress: '図鑑', newGame: '別の遊び', more: 'もっと遊ぶ', finish: '図鑑が完成。友達とも遊んでみよう。',
  paths: ['辺を探す', '向きを決める', '全面を完成'], examples: 'キューブはどう回すの？',
  exampleTitles: ['白い十字にはどのピース？', '上が白いのに未完成？', '6面をそろえるには？'],
  notes: ['白い中心の右に空きがあるね。正面の白いマスを使おう。', '上が白くても側面がずれるよ。上の列と中央を見比べよう。', '白い十字、角、中段をそろえ、黄色の向きと位置を直そう。'],
  hints: ['白い角は使わないの？', '緑はどっちへ？', '手元のキューブが混ざっていたら？'],
  answers: ['十字は2色の辺で作るよ。3色の角は後から使うよ。', '上段を左へ90度。緑の列が緑の中心の上に来るよ。', '実物練習で6面を入力し、1手ずつ確認しよう。'],
  ctas: ['十字に挑戦', '上段をそろえる', '全7ステージへ'], play: '一手を見る', undo: '戻す', mode: '最初の一手から全面完成へ',
  partyLine: '模様を作ったり、ふたりで謎を解いたり、12個の灯籠をともそう。', sample: '例を見る',
  meta: ['3×3入門', '7段階の解き方', '模様リレー', '毎日の課題', 'ふたりの宝箱', '灯籠まつり', '6種類のキューブ'],
  teamText: ['1〜6手で模様を作り、実物で練習。', 'ヒントと操作を交代。4回でふたりの星座が完成。', '交代で短い問題を解いて12個の灯籠をともそう。'],
  shareNote: '端末を交代するか、最新のコードを送ります。作品を保存したりリンクで共有できます。',
}
const ko: typeof zh = {
  learn: '입문', course: '전체 맞추기', party: '함께 놀기', solve: '큐브 풀기', guide: '안내',
  puzzles: ['2×2', '3×3', '피라밍크스', '스큐브', '4×4', '5×5'],
  modes: ['무늬 릴레이', '둘이서 뽑기', '등불 축제'], games: '협동 게임',
  family: '큐브 도감', trail: '여섯 가지 퍼즐', try: '도전', open: '풀이 열기', solved: '도장 획득!', all: '모두 모았어요!',
  next: '다음 퍼즐', retry: '다시 도전', start: '시작', back: '입문으로',
  lesson: '첫 회전', swipe: '밀거나 버튼을 눌러요', action: '금색 테두리의 흰 칸을 위로 밀어 십자를 완성해요.',
  gesture: '바깥쪽을 밀거나 가운데를 끌어 보세요', goal: '목표', practice: '실물 연습',
  trailIntro: '섞는 순서를 보고 마지막부터 되돌려요.', show: '섞기 다시 보기', last: '마지막 수', yourTurn: '반대 방향 고르기', wrong: '반대로 돌려 봐요.', setup: '섞는 중',
  trailTips: ['코너만 있어요. 오른쪽 열을 보세요.', '마지막에 움직인 층부터 되돌려요.', '꼭짓점을 축으로 120도 돌려요.', '대각선을 축으로 절반을 돌려요.', '두 층을 함께 돌려요.', '한 층과 두 층을 구분해요.'],
  menu: '큐브 선택', progress: '내 도감', newGame: '다른 게임', more: '더 보기', finish: '도감을 완성했어요. 친구와도 함께 해봐요.',
  paths: ['모서리 찾기', '방향 보기', '전체 맞추기'], examples: '큐브를 어떻게 돌릴까요?',
  exampleTitles: ['흰 십자에 빠진 조각은?', '위가 흰색인데 왜 아직일까요?', '여섯 면을 맞추려면?'],
  notes: ['흰 중심 오른쪽에 빈칸이 있어요. 정면의 흰 칸을 올려요.', '옆면 윗줄과 그 아래 중심의 색을 비교해요.', '흰 십자, 코너, 중간 층을 맞추고 노란 조각의 방향과 위치를 맞춰요.'],
  hints: ['흰 코너는 왜 안 쓸까요?', '초록 칸은 어디로?', '이미 섞인 큐브가 있다면?'],
  answers: ['십자는 두 색의 모서리로 만들어요. 세 색의 코너는 나중에 맞춰요.', '위층을 왼쪽으로 90도 돌리면 초록 줄이 초록 중심 위에 와요.', '실물 연습에서 여섯 면을 입력하고 한 수씩 확인해요.'],
  ctas: ['십자 도전', '위층 맞추기', '7단계 시작'], play: '한 수 보기', undo: '돌리기', mode: '첫 회전부터 완성까지',
  partyLine: '무늬를 맞추고, 둘이서 단서를 찾거나 함께 등불을 켜요.', sample: '예시 보기',
  meta: ['3×3 입문', '7단계 완성', '무늬 릴레이', '오늘의 퍼즐', '둘이서 뽑기', '등불 축제', '여섯 퍼즐'],
  teamText: ['한 수부터 여섯 수까지 실물로도 연습해요.', '힌트와 회전을 번갈아 네 번 하면 별자리가 완성돼요.', '차례로 문제를 풀어 열두 개의 등불을 켜요.'],
  shareNote: '한 기기를 넘기거나 최신 코드를 공유해요. 완성된 작품은 저장하거나 링크로 보낼 수 있어요.',
}
const fr: typeof zh = {
  learn: 'Débuter', course: 'Apprendre', party: 'Ensemble', solve: 'Résoudre', guide: 'Guide',
  puzzles: en.puzzles, modes: ['Motifs', 'Duo mystère', 'Lanternes'], games: 'En équipe',
  family: 'Collection de puzzles', trail: 'Six puzzles à découvrir', try: 'Essayer', open: 'Résoudre', solved: 'Tampon gagné !', all: 'Collection complète !',
  next: 'Puzzle suivant', retry: 'Rejouer', start: 'Commencer', back: 'Retour aux leçons',
  lesson: 'Ton premier geste', swipe: 'Glisse ou touche un bouton', action: 'Glisse la case blanche encadrée en or vers le haut pour compléter la croix.',
  gesture: 'Glisse un bord pour tourner ou le centre pour observer', goal: 'But', practice: 'Cube réel',
  trailIntro: 'Observe le mélange et inverse les gestes depuis la fin.', show: 'Revoir le mélange', last: 'Dernier geste', yourTurn: 'Choisis le sens inverse', wrong: 'Essaie l’autre sens.', setup: 'Mélange',
  trailTips: ['Observe les coins de droite.', 'Annule en premier le dernier geste.', 'Tourne de 120° autour de la pointe.', 'Fais pivoter la moitié autour d’une diagonale.', 'Déplace deux couches à la fois.', 'Distingue une couche de deux couches.'],
  menu: 'Choisis ton puzzle', progress: 'Ma collection', newGame: 'Autre jeu', more: 'Plus de jeux', finish: 'Collection complète. À toi de jouer avec un ami.',
  paths: ['Trouver une arête', 'Choisir le sens', 'Résoudre'], examples: 'Comment tourner le cube ?',
  exampleTitles: ['Quelle pièce manque à la croix blanche ?', 'Tout blanc dessus, mais pas fini ?', 'Comment terminer les six faces ?'],
  notes: ['Observe le centre blanc. La place libre à droite attend la case blanche de devant.', 'Un tour peut laisser tout le haut blanc. Compare la première rangée au centre juste en dessous.', 'Fais la croix blanche, les coins puis les arêtes du milieu. Oriente et place les pièces jaunes.'],
  hints: ['Pourquoi pas un coin blanc ?', 'Quel sens pour ramener le vert ?', 'Ton cube est déjà mélangé ?'],
  answers: ['Une arête a deux couleurs. Les coins en ont trois et viendront après.', 'Tourne le haut à gauche de 90°. La bande verte arrive sur son centre.', 'Choisis un cube réel dans le cours et saisis les six faces. Vérifie chaque geste.'],
  ctas: ['Essayer la croix', 'Aligner la rangée', 'Commencer les 7 étapes'], play: 'Voir le geste', undo: 'Inverser', mode: 'Du premier geste au cube complet',
  partyLine: 'Forme un motif, joue en duo ou allume douze lanternes en équipe.', sample: 'Voir un exemple',
  meta: ['Débuter le 3×3', 'Cours en 7 étapes', 'Relais de motifs', 'Défi du jour', 'Duo mystère', 'Fête des lanternes', 'Six puzzles'],
  teamText: ['Forme six motifs en un à six gestes et reproduis-les en vrai.', 'Choisis un indice, puis échange les rôles. Quatre tours créent une constellation.', 'À tour de rôle, allumez douze lanternes avec des défis courts.'],
  shareNote: 'Passe l’appareil ou envoie le dernier code. Enregistre l’image ou partage son lien.',
}

export const journeyCopy: Record<Language, typeof zh> = {
  zh,
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].journeyCopy,
  en,
  ja,
  ko,
  ru: EXTRA_LOCALES.ru.journeyCopy,
  es: EXTRA_LOCALES.es.journeyCopy,
  pt: EXTRA_LOCALES.pt.journeyCopy,
  de: EXTRA_LOCALES.de.journeyCopy,
  fr,
}
