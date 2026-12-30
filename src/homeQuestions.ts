import type { Language } from './i18n'
import { EXTRA_LOCALES } from './locales'

export const homeQuestionHeading: Record<Language, string> = {
  zh: '在线魔方求解器常见问题（FAQ）',
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].homeQuestionHeading,
  en: 'Online Rubik’s Cube Solver FAQ',
  ja: 'オンラインキューブソルバーのよくある質問',
  ko: '온라인 큐브 솔버 자주 묻는 질문',
  ru: EXTRA_LOCALES.ru.homeQuestionHeading,
  es: EXTRA_LOCALES.es.homeQuestionHeading,
  pt: EXTRA_LOCALES.pt.homeQuestionHeading,
  de: EXTRA_LOCALES.de.homeQuestionHeading,
  fr: 'FAQ du solveur de Rubik’s Cube en ligne',
}

export const homeQuestions: Record<Language, { name: string; text: string }[]> = {
  zh: [
    {
      name: '第一次学还原三阶魔方，从哪一步开始？',
      text: '打开「白色十字」，把金框里的白块向上滑。转对后，看看白色十字旁的四种侧色是否也对准了各自的中心块。想从打乱练到六面复原，就点「学会复原」。',
    },
    {
      name: '手边没有魔方，也能练习吗？',
      text: '可以。入门练习里，滑动外层就能转一层，拖动中心能换个角度看。拿不准时点「看演示」，再用方向按钮自己转一次。',
    },
    {
      name: '一张实物照片能求解吗？「拍六面」和「导入展开图」怎么选？',
      text: '一张照片拍不到所有色块。拿着三阶魔方时选「拍六面」，按提示逐面拍摄，核对颜色后点「自动求解」。如果图片里六个面已经平铺成十字形，就选「导入展开图」。',
    },
    {
      name: '每种颜色都涂了 9 格，为什么还是无法求解？',
      text: '颜色数量对了，某一面仍可能录反。让白色中心朝上、绿色中心朝前，逐面核对。特别看顶面和底面，靠前的一排都应紧挨绿面。选「涂色」就能改错格。',
    },
    {
      name: '看不懂 U、R、F，要先背公式吗？',
      text: '可以先在设置里选「图示」，看箭头跟转。U、R、F 分别代表上面、右面、正面。正对要转的那一面看，单个字母表示顺时针转 90°，加撇号表示逆时针，加 2 表示转半圈。',
    },
    {
      name: '看演示会算通关吗？怎样试试自己能不能还原？',
      text: '看示例和演示不会加星，也不会推进七关进度。在「学会复原」里选「自己试」，独立完成每关的目标。卡住了，随时可以从当前局面切回「跟着练」。',
    },
    {
      name: '怎么选二阶、三阶、四阶、五阶、金字塔或斜转魔方？',
      text: '方格魔方看一行有几格，3 格就是三阶。面是三角形的选金字塔，正方形面中央有菱形的选斜转（Skewb）。在首页点对应图形试玩，或在「魔方求解」菜单里选同款求解器。',
    },
    {
      name: '怎么请朋友玩同一题，或者一起接力？',
      text: '点魔方下方的分享按钮，把入门关或每日一题的链接发给朋友。玩接力时，每轮把最新的游戏码传给下一位。从同一个旧码分别开始的进度不会合并。',
    },
    {
      name: '我的星星和闯关进度存在哪里？',
      text: '入门星星、魔方印章和七关复原进度保存在这台设备的当前浏览器里。换设备不会自动同步，清除网站数据也会清掉这些记录。',
    },
  ],
  en: [
    {
      name: 'How do I start solving a 3×3 Rubik’s Cube?',
      text: 'Open White cross and swipe the white tile outlined in gold upward. Check that all four side colors of the cross match their centers. Choose Full solve to go from a scramble to all six faces.',
    },
    {
      name: 'Can I practice without a real cube?',
      text: 'Yes. In a lesson, swipe an outer layer to turn it or drag the center to look around. Tap Show me to watch a move, then try it with the direction buttons.',
    },
    {
      name: 'Can I solve a cube from one photo? When should I use Import net?',
      text: 'One photo hides some stickers. For a real 3×3, choose Scan 6 faces, capture each side as shown, check the colors and tap Auto solve. Use Import net for a flat image showing all six faces in a cross.',
    },
    {
      name: 'I have nine stickers of each color. Why can’t the solver find a solution?',
      text: 'A face may be rotated in the diagram. Hold the white center up and the green center toward you. On both the top and bottom faces, the front row should touch the green face in the diagram. Use Paint to fix any mismatches.',
    },
    {
      name: 'Do I need to memorize moves like U, R and F?',
      text: 'Choose Visual in Settings to follow arrows first. U, R and F mean the upper, right and front faces. Look straight at the face you turn. A letter alone means 90° clockwise, a prime means counterclockwise and a 2 means a half turn.',
    },
    {
      name: 'Do demos count toward my progress? How can I test myself?',
      text: 'Watching examples and demos leaves your stars and course progress unchanged. Open Full solve and choose Try solo to tackle all seven goals. If you get stuck, switch to Follow along from your current position.',
    },
    {
      name: 'Which of the six puzzles do I have?',
      text: 'Count the squares across one face to pick 2×2, 3×3, 4×4 or 5×5. Triangular faces point to Pyraminx. A diamond in the middle of each square face points to Skewb. Tap a puzzle on the home page to try it, or select it in Cube Solver.',
    },
    {
      name: 'Can a friend play the same puzzle or take the next turn?',
      text: 'Tap Share under the cube to send the same lesson or daily puzzle. In a relay, pass the latest game code to the next player after each turn. Separate games started from an old code stay separate.',
    },
    {
      name: 'Where is my progress saved?',
      text: 'This browser saves your lesson stars, puzzle stamps and current seven-stage solve on this device. Clearing site data removes them. They don’t sync automatically to other devices.',
    },
  ],
  ja: [
    {
      name: '初めての3×3キューブ、何から始めればいい？',
      text: '「白い十字」を開き、金色の枠の白いマスを上にスワイプしよう。十字ができたら、4つの側面の色もそれぞれの中心と合っているか確認。「全面を完成」では、混ぜたところから6面をそろえる練習ができるよ。',
    },
    {
      name: '手元にキューブがなくても練習できる？',
      text: 'レッスンでは外側の列をスワイプするとその列が回り、中央をドラッグすると視点が変わるよ。「お手本」で動きを見てから、矢印のボタンで試してみよう。',
    },
    {
      name: '写真1枚で解ける？ 展開図の画像はいつ使うの？',
      text: '写真1枚では裏側の色がわからないので、実物の3×3は案内に沿って6面を順に撮影しよう。色を確認してから解き方を表示するよ。画像の読み込みには、6面を十字に並べた平らな展開図を使ってね。',
    },
    {
      name: '各色が9マスずつなのに解けないのはなぜ？',
      text: '面の向きがずれているかも。白の中心を上、緑の中心を手前にして、展開図と見比べよう。上面も下面も手前の列が緑の面に接するよ。違うマスはペイントで直せるよ。',
    },
    {
      name: 'U、R、F などの記号は覚えないといけない？',
      text: '設定で「図解」を選ぶと矢印を見ながら練習できるよ。Uは上面、Rは右面、Fは正面。回す面を正面から見て、文字だけなら時計回りに90度、′が付けば反時計回りに90度、2なら半回転だよ。',
    },
    {
      name: 'お手本を見るとクリアになる？ 自力で解くには？',
      text: '例やお手本を見ても星の数やステージの進み具合は変わらないよ。「全面を完成」で「自力で挑戦」を選び、7つの目標に挑もう。迷ったら今の状態から「一緒に練習」に切り替えられるよ。',
    },
    {
      name: '6種類のうち、どのパズルを選べばいい？',
      text: '1列のマスの数で2×2、3×3、4×4、5×5を選ぼう。面が三角形ならピラミンクス、正方形の面の真ん中にひし形があればスキューブ。ホームの絵から遊ぶか、「解き方」で同じ形を選んでね。',
    },
    {
      name: '友達と同じ問題に挑戦したり、交代で遊んだりできる？',
      text: 'キューブの下の共有ボタンから、同じレッスンや今日の問題のリンクを送れるよ。リレーでは毎回最新のコードを次の人に渡してね。古いコードから別々に進めた記録は合流しないよ。',
    },
    {
      name: '進み具合はどこに保存される？',
      text: 'レッスンの星、図鑑のスタンプ、7ステージの進み具合は、この端末のブラウザに保存されるよ。他の端末には自動で同期されず、サイトのデータを消すと記録も消えるよ。',
    },
  ],
  ko: [
    {
      name: '3×3 큐브를 처음 맞출 때 무엇부터 하면 되나요?',
      text: '‘흰색 십자가’를 열고 금색 테두리의 흰 칸을 위로 밀어요. 십자가를 만들면 옆면 네 곳의 색도 각 면의 중심과 맞는지 살펴보세요. ‘전체 맞추기’에서는 섞는 단계부터 여섯 면을 모두 맞출 수 있어요.',
    },
    {
      name: '실제 큐브가 없어도 연습할 수 있나요?',
      text: '네. 입문 연습에서 바깥쪽 줄을 밀면 한 층이 돌아가고 가운데를 끌면 시점이 바뀌어요. ‘시범 보기’로 동작을 본 뒤 방향 버튼을 눌러 직접 해 보세요.',
    },
    {
      name: '사진 한 장으로 풀 수 있나요? 전개도는 언제 불러오나요?',
      text: '사진 한 장에는 뒷면이 보이지 않아요. 실제 3×3 큐브는 안내에 따라 여섯 면을 차례로 찍고 색을 확인한 뒤 풀이를 시작하세요. 이미지로 불러올 때는 여섯 면을 십자 모양으로 펼친 평면 전개도를 사용해요.',
    },
    {
      name: '색마다 9칸씩 채웠는데 왜 풀리지 않나요?',
      text: '입력한 면의 방향이 달라졌을 수 있어요. 흰색 중심을 위로, 초록색 중심을 앞으로 두세요. 전개도에서 윗면과 아랫면 모두 앞쪽 줄이 초록색 면과 맞닿아야 해요. 다른 칸은 페인트로 고칠 수 있어요.',
    },
    {
      name: 'U, R, F 같은 기호를 외워야 하나요?',
      text: '설정에서 ‘그림’을 선택하고 화살표를 따라 해 보세요. U는 윗면, R은 오른쪽 면, F는 앞면이에요. 돌릴 면을 정면에서 볼 때 글자만 있으면 시계 방향으로 90도, ′가 붙으면 반시계 방향으로 90도, 2가 붙으면 반 바퀴 돌려요.',
    },
    {
      name: '시범을 봐도 통과되나요? 혼자 실력을 확인하려면요?',
      text: '예시나 시범을 봐도 별 개수와 단계별 진행 상황은 그대로예요. ‘전체 맞추기’에서 ‘혼자 도전’을 골라 일곱 단계에 도전해 보세요. 막히면 현재 상태에서 ‘따라 하기’로 바꿀 수 있어요.',
    },
    {
      name: '여섯 가지 퍼즐 중 어떤 것을 선택하나요?',
      text: '한 줄의 칸 수에 따라 2×2, 3×3, 4×4, 5×5를 고르세요. 면이 삼각형이면 피라밍크스, 정사각형 면 가운데에 마름모가 있으면 스큐브예요. 홈에서 그림을 눌러 체험하거나 ‘큐브 풀기’에서 같은 모양을 선택하세요.',
    },
    {
      name: '친구도 같은 문제를 풀거나 이어서 할 수 있나요?',
      text: '큐브 아래의 공유 버튼으로 같은 입문 문제나 오늘의 퍼즐 링크를 보내세요. 릴레이에서는 차례가 끝날 때마다 최신 코드를 다음 사람에게 전달하세요. 이전 코드로 각자 시작한 게임의 진행 상황은 합쳐지지 않아요.',
    },
    {
      name: '진행 상황은 어디에 저장되나요?',
      text: '입문 연습에서 얻은 별, 도감의 도장, 일곱 단계의 진행 상황은 이 기기의 브라우저에 저장돼요. 다른 기기와 자동으로 동기화되지 않으며 사이트 데이터를 지우면 기록도 사라져요.',
    },
  ],
  fr: [
    {
      name: 'Par où commencer pour résoudre un Rubik’s Cube 3×3 ?',
      text: 'Ouvre « Croix blanche » et fais glisser la case blanche encadrée d’or vers le haut. Vérifie que les quatre couleurs sur les côtés de la croix correspondent à leurs centres. Choisis « Apprendre » pour partir d’un cube mélangé et finir les six faces.',
    },
    {
      name: 'Puis-je m’entraîner sans avoir de cube ?',
      text: 'Oui. Dans une leçon, fais glisser un bord pour tourner une couche, ou le centre pour changer de point de vue. Touche « Démo » pour voir le geste, puis essaie avec les flèches.',
    },
    {
      name: 'Une seule photo suffit-elle ? Quand faut-il importer un patron ?',
      text: 'Une photo cache une partie des cases. Pour un vrai 3×3, photographie les six faces une à une en suivant les indications, puis vérifie les couleurs avant de lancer la résolution. Pour importer une image, utilise un patron à plat où les six faces forment une croix.',
    },
    {
      name: 'J’ai neuf cases de chaque couleur. Pourquoi le cube est-il impossible à résoudre ?',
      text: 'Une face a peut-être été saisie dans le mauvais sens. Place le centre blanc en haut et le vert face à toi. Sur le patron, la rangée avant du haut et celle du bas doivent toucher la face verte. Corrige les cases avec le pinceau.',
    },
    {
      name: 'Faut-il apprendre les lettres U, R et F par cœur ?',
      text: 'Choisis « Visuel » dans les réglages pour suivre les flèches. U, R et F désignent le haut, la droite et l’avant. Regarde la face à tourner bien en face. Une lettre seule indique un quart de tour dans le sens des aiguilles d’une montre, un ′ le sens inverse et un 2 un demi-tour.',
    },
    {
      name: 'Une démo valide-t-elle une étape ? Comment essayer sans aide ?',
      text: 'Les exemples et les démos laissent tes étoiles et ta progression intactes. Dans « Apprendre », choisis « En solo » pour tenter les sept étapes. Si tu bloques, repasse en mode « Avec aide » sans perdre ta position.',
    },
    {
      name: 'Lequel des six puzzles choisir ?',
      text: 'Compte les cases sur une rangée pour choisir le 2×2, le 3×3, le 4×4 ou le 5×5. Le Pyraminx a des faces triangulaires et le Skewb un losange au centre de chaque face carrée. Touche le dessin sur l’accueil pour essayer ou choisis ton modèle dans « Résoudre ».',
    },
    {
      name: 'Comment proposer le même défi à un ami ou jouer en relais ?',
      text: 'Touche le bouton de partage sous le cube pour copier le lien de la leçon ou du défi du jour. En relais, passe le dernier code au joueur suivant après chaque tour. Deux parties lancées séparément avec un ancien code ne fusionnent pas.',
    },
    {
      name: 'Où ma progression est-elle enregistrée ?',
      text: 'Tes étoiles, tes tampons et ta progression dans les sept étapes sont enregistrés dans ce navigateur sur cet appareil. Ils ne se synchronisent pas automatiquement avec tes autres appareils. Effacer les données du site supprime aussi ces résultats.',
    },
  ],
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].homeQuestions,
  ru: EXTRA_LOCALES.ru.homeQuestions,
  es: EXTRA_LOCALES.es.homeQuestions,
  pt: EXTRA_LOCALES.pt.homeQuestions,
  de: EXTRA_LOCALES.de.homeQuestions,
}
