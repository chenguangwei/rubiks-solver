import { translatedText, type Language } from './i18n'
import { EXTRA_LOCALES } from './locales'
import type { PuzzleId } from './puzzles/types'

export function guideHeading(language: Language, puzzle: PuzzleId, name: string) {
  const key = 'guide.' + puzzle + '.heading'
  const text = translatedText(language, key)
  return text && text !== key ? text : puzzleGuideCopy[language].title.replace('{puzzle}', name)
}

const en = {
  title: '{puzzle} guide',
  start: 'Set up the example',
  ready: 'Ready to solve',
  reset: 'Replay',
  hold: 'Keep white on top and green in front, even when the view moves.',
  setup: 'Begin with a solved puzzle. Match the view, then follow each move to set up the example.',
  entry: {
    mini: 'Scan all six faces or use a random scramble. Check the colors of the eight corners.',
    cube: 'Scan six faces, paint the stickers or import a flat net. Use the camera for a real cube.',
    big: 'Start with a random scramble or turn a solved cube on screen. The solver reverses those moves. A scan alone is for manual practice.',
    shape: 'Try a random scramble or enter the turns by hand. The letters name corners, and each turn is 120°.',
  },
  solve: 'Check the preview against your puzzle. Choose automatic solving for a route or turn the puzzle yourself in manual mode.',
  follow: 'Press Next after each turn on your puzzle. If the colors differ, step back and check which side is facing you.',
}

export const puzzleGuideCopy: Record<Language, typeof en> = {
  en,
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].puzzleGuideCopy,
  ru: EXTRA_LOCALES.ru.puzzleGuideCopy,
  es: EXTRA_LOCALES.es.puzzleGuideCopy,
  pt: EXTRA_LOCALES.pt.puzzleGuideCopy,
  de: EXTRA_LOCALES.de.puzzleGuideCopy,
  zh: {
    title: '{puzzle}指南',
    start: '摆出示例', ready: '开始复原', reset: '重播',
    hold: '画面会换视角，手中始终保持白上绿前。',
    setup: '拿一个已复原的魔方，对照画面摆好方向。跟着每一步打乱，就能从同一个局面开始。',
    entry: {
      mini: '拍下六个面，或先随机打乱。二阶只有八个角块，核对每个角上的三种颜色。',
      cube: '实物魔方逐面拍摄，拍满六面。也可以涂色录入，或导入平铺的六面展开图。',
      big: '先随机打乱，或从复原状态手动转几步。自动求解依靠这些转动记录倒推，只有扫描结果时可以手动练习。',
      shape: '随机打乱，或手动输入转法。字母对应不同的角，每次转 120°。',
    },
    solve: '拖动画面，核对每一面。想看还原路线就选自动求解，也可以自己转。',
    follow: '在手里的魔方上做完一个动作，再点下一步。颜色对不上时，退一步检查握持方向。',
  },
  ja: {
    title: '{puzzle}のガイド',
    start: '見本を作る', ready: '解き始める', reset: 'もう一度',
    hold: '画面が動いても、手元では白を上、緑を手前に保とう。',
    setup: 'そろったパズルを画面と同じ向きで持ち、順番に回して見本を作ろう。',
    entry: {
      mini: '6面を撮影するか、ランダムに混ぜよう。8個のコーナーの色を確認しよう。',
      cube: '実物の6面を順に撮影しよう。手で色を塗るか、平らな展開図も読み込めるよ。',
      big: 'ランダムに混ぜるか、完成形から手で回そう。自動で解くには回転履歴が必要。撮影だけなら手動で練習できるよ。',
      shape: 'ランダムに混ぜるか、手で回そう。文字は角を示し、1回に120°回すよ。',
    },
    solve: '画面を回して各面を確認しよう。手順を見るには自動で解き、自分で回すには手動を選ぼう。',
    follow: '手元で1回回したら「次へ」。色が違ったら1手戻って持ち方を確かめよう。',
  },
  ko: {
    title: '{puzzle} 가이드',
    start: '예시 만들기', ready: '풀이 시작', reset: '다시 보기',
    hold: '화면이 움직여도 흰색은 위에, 초록색은 앞에 두세요.',
    setup: '맞춰진 퍼즐을 화면과 같은 방향으로 잡고 순서대로 돌려 예시를 만들어요.',
    entry: {
      mini: '여섯 면을 찍거나 무작위로 섞은 뒤 모서리의 코너 조각 여덟 개를 확인해요.',
      cube: '실제 큐브의 여섯 면을 하나씩 찍어요. 직접 색칠하거나 평면 전개도를 가져와도 돼요.',
      big: '무작위로 섞거나 맞춰진 큐브를 화면에서 직접 돌려요. 자동 풀이는 기록을 거꾸로 따라가요. 스캔만 하면 수동으로 연습할 수 있어요.',
      shape: '무작위로 섞거나 직접 돌려요. 글자는 꼭짓점을 나타내고 한 번에 120°씩 돌려요.',
    },
    solve: '화면을 돌려 각 면을 확인해요. 풀이 순서를 보려면 자동 풀이, 직접 돌리려면 수동 풀이를 선택해요.',
    follow: '손에 든 퍼즐을 한 번 돌릴 때마다 다음을 눌러요. 색이 다르면 한 단계 돌아가서 잡는 방향을 확인해요.',
  },
  fr: {
    title: 'Guide du {puzzle}',
    start: 'Préparer le modèle', ready: 'Commencer', reset: 'Revoir',
    hold: 'Garde le blanc en haut et le vert devant, même si la vue change.',
    setup: 'Prends un puzzle résolu. Oriente-le comme à l’écran et reproduis chaque mouvement pour préparer le modèle.',
    entry: {
      mini: 'Scanne les six faces ou mélange au hasard. Vérifie les couleurs des huit coins.',
      cube: 'Photographie les six faces une par une. Tu peux aussi colorier les cases ou importer une image du patron à plat.',
      big: 'Mélange au hasard ou tourne le cube résolu à l’écran. La résolution automatique inverse cet historique. Un scan seul permet de s’entraîner à la main.',
      shape: 'Mélange au hasard ou entre les mouvements. Les lettres indiquent les coins. Chaque rotation fait 120°.',
    },
    solve: 'Vérifie les faces à l’écran. Choisis la résolution automatique pour voir la solution ou le mode manuel pour tourner toi-même.',
    follow: 'Après chaque geste sur ton puzzle, passe au suivant. Si les couleurs diffèrent, reviens en arrière et vérifie le sens du puzzle.',
  },
}
