import type { Language } from './i18n'
import { EXTRA_LOCALES } from './locales'

const zh = {
  title: '一起拼灯会', goal: '拼出右边的图案，点亮一盏灯。', hint: '跟着箭头转动魔方。', color: '灯色',
  colors: ['朱红', '金橙', '翡翠', '海蓝', '紫藤'], lit: '点亮了！', lamps: '花灯', team: '队伍人数',
  exit: '回到花样派对', restart: '重新开局', reset: '重新开始会替换这次灯会进度。',
  final: '十二盏灯，全亮了！', view: '欣赏灯会', save: '保存作品', failed: '保存失败，请重试。',
  share: '分享灯会', join: '输入灯会码', code: '灯会码', invalid: '灯会码无效，请检查后再试。',
  how: '一人点一盏。轮到下一位时，传递设备或把最新的灯会码发给朋友。灯上的数字是玩家号。',
  local: '本地链接仅限本机。朋友可在同版本的灯会里输入灯会码。',
  snapshot: '每次分享都会保留当时的进度。接棒请用最新的码。',
}

export const lanternCopy: Record<Language, typeof zh> = {
  zh,
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].lanternCopy,
  ru: EXTRA_LOCALES.ru.lanternCopy,
  es: EXTRA_LOCALES.es.lanternCopy,
  pt: EXTRA_LOCALES.pt.lanternCopy,
  de: EXTRA_LOCALES.de.lanternCopy,
  en: {
    title: 'Lantern festival', goal: 'Match the pattern to light a lantern.', hint: 'Follow the arrow on the cube.', color: 'Lantern color',
    colors: ['Red', 'Gold', 'Jade', 'Blue', 'Violet'], lit: 'Lit up!', lamps: 'Lanterns', team: 'Team size',
    exit: 'Back to Party', restart: 'New game', reset: 'A new game will replace this festival’s progress.',
    final: 'All twelve lanterns glow!', view: 'View festival', save: 'Save artwork', failed: 'Could not save. Try again.',
    share: 'Share festival', join: 'Enter festival code', code: 'Festival code', invalid: 'Check the festival code and try again.',
    how: 'Light one lantern each. Pass the device or send the newest code to the next player. Each light shows its player number.',
    local: 'Local links only work here. Friends can enter the code in the same version of this game.',
    snapshot: 'Each code saves one moment. Use the newest code to continue.',
  },
  ja: {
    title: 'みんなの灯り祭り', goal: 'お手本の模様を作って、灯りをつけよう。', hint: '矢印の方向へ回そう。', color: '灯りの色',
    colors: ['赤', '金', '緑', '青', '紫'], lit: '点灯！', lamps: '灯り', team: '人数',
    exit: 'パーティーへ', restart: '最初から', reset: '今のお祭りの進行状況をリセットします。',
    final: '12 個の灯りがともったよ！', view: 'お祭りを見る', save: '作品を保存', failed: '保存できません。もう一度お試しください。',
    share: 'お祭りを共有', join: 'お祭りコードを入力', code: 'お祭りコード', invalid: 'コードを確認してもう一度お試しください。',
    how: 'ひとり一つずつ灯してね。次の人に端末か最新のコードを渡そう。灯りの数字はプレイヤー番号だよ。',
    local: 'ローカルリンクはこの端末専用です。友達は同じバージョンでコードを入力してください。',
    snapshot: 'コードはその時点の記録です。最新のコードで続きを遊ぼう。',
  },
  ko: {
    title: '함께하는 등불 축제', goal: '무늬를 맞춰 등불을 켜 보세요.', hint: '화살표 방향으로 돌려요.', color: '등불 색상',
    colors: ['빨강', '금색', '초록', '파랑', '보라'], lit: '불이 켜졌어요!', lamps: '등불', team: '인원',
    exit: '파티로 돌아가기', restart: '새 게임', reset: '지금까지의 축제 진행 기록이 초기화됩니다.',
    final: '등불 열두 개가 모두 켜졌어요!', view: '축제 보기', save: '작품 저장', failed: '저장하지 못했어요. 다시 시도해 주세요.',
    share: '축제 공유', join: '축제 코드 입력', code: '축제 코드', invalid: '코드를 확인하고 다시 시도해 주세요.',
    how: '한 명씩 등불을 켜고 다음 사람에게 기기나 최신 코드를 건네주세요. 등불의 숫자는 플레이어 번호예요.',
    local: '로컬 링크는 이 기기에서만 열려요. 친구는 같은 버전에서 코드를 입력하세요.',
    snapshot: '코드에는 그때의 진행 상황이 담겨요. 최신 코드로 이어서 즐겨요.',
  },
  fr: {
    title: 'Fête des lanternes', goal: 'Reproduis le motif pour allumer une lanterne.', hint: 'Suis la flèche sur le cube.', color: 'Couleur',
    colors: ['Rouge', 'Or', 'Jade', 'Bleu', 'Violet'], lit: 'Allumée !', lamps: 'Lanternes', team: 'Équipe',
    exit: 'Retour aux défis', restart: 'Rejouer', reset: 'Une nouvelle partie remplacera ta progression.',
    final: 'Les douze lanternes brillent !', view: 'Voir la fête', save: 'Enregistrer l’image', failed: 'Enregistrement impossible. Réessaie.',
    share: 'Partager la fête', join: 'Entrer un code', code: 'Code de la fête', invalid: 'Vérifie le code de la fête et réessaie.',
    how: 'Une lanterne par personne. Passe ton appareil ou le dernier code au joueur suivant. Chaque lanterne porte le numéro de son joueur.',
    local: 'Lien local uniquement. Tes amis peuvent saisir le code dans la même version du jeu.',
    snapshot: 'Chaque code garde la progression au moment du partage. Utilise le dernier code reçu.',
  },
}
