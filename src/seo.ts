import { useEffect, useMemo } from 'react'
import { useI18n, translatedText, type Language } from './i18n'
import { EXTRA_LOCALES, LOCALE_UPGRADES } from './locales'
import type { FaqHeadings, LandingSeo, SeoCopy } from './locales/types'
import { homeQuestions } from './homeQuestions'
import { deskCopy } from './deskCopy'
import { guideHeading } from './puzzleGuideCopy'
import { journey, journeyCopy } from './journey'
import { courseLabels } from './courseLabels'
import { lessonCopy } from './lessonCopy'
import { getPuzzleDefinition } from './puzzles/catalog'
import type { PuzzleId } from './puzzles/types'
import { SEO_ARTICLES } from './seoArticles'

const SITE_ORIGIN = 'https://rubikssolver.pro'
const HOME_URL = `${SITE_ORIGIN}/`
const ABOUT_URL = `${SITE_ORIGIN}/about`

export type SeoArticlePage = 'how2x2' | 'how4x4' | 'cubeStats'
const games = ['learn', 'course', 'party', 'daily', 'blind', 'lantern', 'trail'] as const
type GamePage = typeof games[number]
export type SeoPage = 'about' | 'guide' | PuzzleId | SeoArticlePage | GamePage

function isGame(page: SeoPage): page is GamePage {
  return games.some(mode => page === mode)
}

function gameMetadata(page: GamePage, language: Language) {
  const ui = journeyCopy[language]
  const descriptions: Record<GamePage, string> = {
    learn: ui.mode + ' · ' + ui.action + ' ' + ui.notes[2],
    course: language === 'en'
      ? "Master the 3x3 Rubik's Cube step by step in seven interactive stages—from white cross to final corners—with live 3D guidance and real-cube practice."
      : courseLabels[language].introText + ' ' + courseLabels[language].soloText,
    daily: lessonCopy[language].dailyText,
    party: ui.teamText[0] + ' ' + ui.partyLine,
    blind: ui.teamText[1] + ' ' + ui.shareNote,
    lantern: ui.teamText[2] + ' ' + ui.shareNote,
    trail: ui.trailIntro + ' ' + ui.puzzles.join(' · '),
  }
  return {
    ...SEO_COPY[language],
    title: ui.meta[games.indexOf(page)] + ' | SolveJoy',
    description: descriptions[page],
  }
}

function englishOnly(copy: SeoCopy): Record<Language, SeoCopy> {
  return {
    en: copy,
    zh: copy,
    'zh-Hant': copy,
    ja: copy,
    ko: copy,
    ru: copy,
    es: copy,
    pt: copy,
    de: copy,
    fr: copy,
  }
}

const SEO_COPY: Record<Language, SeoCopy> = {
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].seo.main,
  ru: EXTRA_LOCALES.ru.seo.main,
  es: EXTRA_LOCALES.es.seo.main,
  pt: EXTRA_LOCALES.pt.seo.main,
  de: EXTRA_LOCALES.de.seo.main,
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: "SolveJoy - Online 3x3 Rubik's Cube Solver",
    description:
      'Learn with six interactive cube lessons and a daily puzzle. Scan or enter a real 3x3 cube and follow an animated solution one turn at a time.',
    keywords:
      "Rubik's Cube solver, 3x3 cube solver, online cube solver, Kociemba solver, cube algorithm, SolveJoy",
  },
  zh: {
    htmlLang: 'zh-Hans',
    ogLocale: 'zh_CN',
    title: 'SolveJoy - 在线 3x3 魔方求解器',
    description:
      '用六关互动练习和每日一题学习转动三阶魔方。扫描实物六面或手工填色，跟随 3D 动画逐步复原。',
    keywords:
      '魔方求解器, 三阶魔方求解器, 在线魔方求解, 3x3 魔方, Kociemba 求解, SolveJoy',
  },
  ja: {
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    title: 'SolveJoy - オンライン 3x3 ルービックキューブソルバー',
    description:
      '6つのレッスンと今日の問題でキューブの回し方を練習。手元の3x3を撮影するか色を入力し、3Dアニメーションで一手ずつ解けます。',
    keywords:
      'ルービックキューブ ソルバー, 3x3 キューブ ソルバー, オンライン キューブ 解法, Kociemba, SolveJoy',
  },
  ko: {
    htmlLang: 'ko',
    ogLocale: 'ko_KR',
    title: 'SolveJoy - 온라인 3x3 큐브 솔버',
    description:
      '여섯 단계의 연습과 오늘의 퍼즐로 큐브를 배워 보세요. 3x3 큐브의 여섯 면을 촬영하거나 색을 입력하고 3D 동작을 한 수씩 따라 하세요.',
    keywords:
      '큐브 솔버, 3x3 큐브 풀이, 온라인 큐브 솔버, Kociemba, 루빅스 큐브, SolveJoy',
  },
  fr: {
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    title: 'SolveJoy - Solveur de Rubik 3x3 en ligne',
    description:
      'Découvre six leçons interactives et un défi par jour. Scanne ton cube 3x3 ou saisis ses couleurs et suis les gestes en 3D.',
    keywords:
      "solveur Rubik's Cube, solveur cube 3x3, solveur en ligne, Kociemba, algorithme Rubik, SolveJoy",
  },
}

const ABOUT_SEO_COPY: Record<Language, SeoCopy> = {
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].seo.about,
  ru: EXTRA_LOCALES.ru.seo.about,
  es: EXTRA_LOCALES.es.seo.about,
  pt: EXTRA_LOCALES.pt.seo.about,
  de: EXTRA_LOCALES.de.seo.about,
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: "About SolveJoy — Online Rubik's Cube Solver (2x2 to 5x5)",
    description:
      "See how SolveJoy's free online Rubik's Cube solver supports 2x2, 3x3, 4x4, 5x5, Pyraminx, and Skewb with camera scan, guides, and 3D playback.",
    keywords:
      "SolveJoy, online Rubik's Cube solver, 2x2 solver, 3x3 solver, 4x4 solver, 5x5 solver, Pyraminx solver, Skewb solver",
  },
  zh: {
    htmlLang: 'zh-Hans',
    ogLocale: 'zh_CN',
    title: 'SolveJoy 能做什么 - 在线多类型魔方求解帮助',
    description:
      '了解 SolveJoy 如何覆盖 2x2、3x3、4x4、5x5、金字塔和 Skewb，并提供独立指南、求解流程、记号说明和步骤播放。',
    keywords:
      'SolveJoy 功能, 多类型魔方求解帮助, 2x2 指南, 3x3 指南, 4x4 指南, 5x5 指南, 金字塔指南, Skewb 指南',
  },
  ja: {
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    title: 'SolveJoy でできること - オンラインキューブ解法ヘルプ',
    description:
      'SolveJoy が 2x2、3x3、4x4、5x5、Pyraminx、Skewb を種類別ガイド、記法、再生で支援する方法を紹介します。',
    keywords:
      'SolveJoy 機能, キューブ 解法 ヘルプ, 2x2 ガイド, 3x3 ガイド, 4x4 ガイド, Pyraminx, Skewb',
  },
  ko: {
    htmlLang: 'ko',
    ogLocale: 'ko_KR',
    title: 'SolveJoy로 할 수 있는 일 - 온라인 큐브 풀이 도움말',
    description:
      'SolveJoy가 2x2, 3x3, 4x4, 5x5, Pyraminx, Skewb를 퍼즐별 가이드, 표기법, 풀이 흐름, 재생으로 지원하는 방법을 소개합니다.',
    keywords:
      'SolveJoy 기능, 큐브 풀이 도움말, 2x2 가이드, 3x3 가이드, 4x4 가이드, Pyraminx, Skewb',
  },
  fr: {
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    title: "Ce que SolveJoy peut faire - Aide Rubik's Cube en ligne",
    description:
      "Découvrez comment SolveJoy prend en charge 2x2, 3x3, 4x4, 5x5, Pyraminx et Skewb avec guides, notations, flux de résolution et lecture adaptés.",
    keywords:
      "fonctionnalités SolveJoy, aide cube en ligne, guide 2x2, guide 3x3, guide 4x4, guide 5x5, Pyraminx, Skewb",
  },
}

const MINI_CUBE_SEO_COPY: Record<Language, SeoCopy> = {
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].seo.puzzles['222'],
  ru: EXTRA_LOCALES.ru.seo.puzzles['222'],
  es: EXTRA_LOCALES.es.seo.puzzles['222'],
  pt: EXTRA_LOCALES.pt.seo.puzzles['222'],
  de: EXTRA_LOCALES.de.seo.puzzles['222'],
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: "2x2 Rubik's Cube Solver Online — Free 3D Solver",
    description:
      "Free online 2x2 Rubik's Cube (Pocket Cube) solver in your browser. Scan your 2x2 cube, scramble, or turn faces manually and follow verified 3D moves.",
    keywords:
      "2x2 Rubik's Cube solver, 2x2 cube solver online, online 2x2 solver, 2x2x2 solver, pocket cube solver, mini cube solver",
  },
  zh: {
    htmlLang: 'zh-Hans',
    ogLocale: 'zh_CN',
    title: 'Mini Cube Solver 2x2x2 - 在线 2x2 迷你魔方求解器',
    description:
      '在线求解合法 2x2 迷你魔方打乱状态，在浏览器中生成解法、校验结果，并展示清晰步骤。',
    keywords: '2x2 魔方求解器, 迷你魔方求解器, 2x2x2 求解器, 在线 2x2 魔方',
  },
  ja: {
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    title: 'Mini Cube Solver 2x2x2 - オンライン 2x2 キューブソルバー',
    description:
      '合法な 2x2 ミニキューブのスクランブルをブラウザ内で解き、解法と検証済みの手順を表示します。',
    keywords: '2x2 キューブ ソルバー, ミニキューブ ソルバー, 2x2x2 ソルバー',
  },
  ko: {
    htmlLang: 'ko',
    ogLocale: 'ko_KR',
    title: 'Mini Cube Solver 2x2x2 - 온라인 2x2 큐브 풀이',
    description:
      '합법적인 2x2 미니 큐브 스크램블을 브라우저에서 풀고, 검증된 해법 순서를 확인합니다.',
    keywords: '2x2 큐브 풀이, 미니 큐브 솔버, 2x2x2 솔버, 온라인 2x2 큐브',
  },
  fr: {
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    title: 'Mini Cube Solver 2x2x2 - Solveur 2x2 en ligne',
    description:
      'Résolvez des mélanges valides de mini cube 2x2 dans le navigateur avec vérification locale et séquence de mouvements claire.',
    keywords: 'solveur 2x2, mini cube solver, solveur 2x2x2, cube 2x2 en ligne',
  },
}

const REVENGE_CUBE_SEO_COPY: Record<Language, SeoCopy> = {
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].seo.puzzles['444'],
  ru: EXTRA_LOCALES.ru.seo.puzzles['444'],
  es: EXTRA_LOCALES.es.seo.puzzles['444'],
  pt: EXTRA_LOCALES.pt.seo.puzzles['444'],
  de: EXTRA_LOCALES.de.seo.puzzles['444'],
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: "4x4 Rubik's Cube Solver Online — Free 3D Solver",
    description:
      "Free online 4x4 Rubik's Cube (Rubik's Revenge) practice solver with 3D preview, wide moves (Uw, Rw), camera capture, and verified step-by-step playback.",
    keywords:
      "4x4 cube solver online, online 4x4 cube solver, 4x4 Rubik's Cube solver, Rubik's Revenge solver, 4x4x4 solver",
  },
  zh: {
    htmlLang: 'zh-Hans',
    ogLocale: 'zh_CN',
    title: "Rubik's Revenge Solver 4x4x4 - 在线 4x4 魔方求解器",
    description:
      '在线练习合法 4x4 魔方打乱，支持 3D 预览、宽层转动、拍照录入、验证回放和清晰步骤。',
    keywords: '4x4 魔方求解器, 四阶魔方求解器, 4x4x4 求解器, 在线 4x4 魔方',
  },
  ja: {
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    title: "Rubik's Revenge Solver 4x4x4 - オンライン 4x4 キューブソルバー",
    description:
      '合法な 4x4 キューブのスクランブルをブラウザで練習し、3D プレビュー、ワイドムーブ、撮影入力、検証済み再生を使えます。',
    keywords: '4x4 キューブ ソルバー, 4x4x4 ソルバー, Rubik Revenge ソルバー',
  },
  ko: {
    htmlLang: 'ko',
    ogLocale: 'ko_KR',
    title: "Rubik's Revenge Solver 4x4x4 - 온라인 4x4 큐브 풀이",
    description:
      '합법적인 4x4 큐브 스크램블을 브라우저에서 연습하고 3D 미리보기, 와이드 무브, 촬영 입력, 검증된 재생을 확인합니다.',
    keywords: '4x4 큐브 풀이, 4x4x4 솔버, 온라인 4x4 큐브',
  },
  fr: {
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    title: "Rubik's Revenge Solver 4x4x4 - Solveur 4x4 en ligne",
    description:
      'Entraînez-vous sur des mélanges valides de cube 4x4 avec aperçu 3D, mouvements larges, capture photo, lecture vérifiée et route claire.',
    keywords: 'solveur 4x4, solveur Rubik Revenge, solveur 4x4x4, cube 4x4 en ligne',
  },
}

const PROFESSOR_CUBE_SEO_COPY: Record<Language, SeoCopy> = {
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].seo.puzzles['555'],
  ru: EXTRA_LOCALES.ru.seo.puzzles['555'],
  es: EXTRA_LOCALES.es.seo.puzzles['555'],
  pt: EXTRA_LOCALES.pt.seo.puzzles['555'],
  de: EXTRA_LOCALES.de.seo.puzzles['555'],
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: "5x5 Rubik's Cube Solver Online — Free 3D Solver",
    description:
      "Free online 5x5 Rubik's Cube (Professor's Cube) practice solver with 3D preview, wide turns, camera capture, and verified reverse-route playback.",
    keywords:
      "5x5 cube solver online, online 5x5 cube solver, 5x5 Rubik's Cube solver, Professor's Cube solver, 5x5x5 solver",
  },
  zh: {
    htmlLang: 'zh-Hans',
    ogLocale: 'zh_CN',
    title: "Professor's Cube Solver 5x5x5 - 在线 5x5 魔方练习求解器",
    description:
      '在线练习合法 5x5 五阶魔方打乱，并对生成打乱和手动历史提供已验证的反向回放路线。',
    keywords: '5x5 魔方求解器, 五阶魔方求解器, 5x5x5 求解器, 在线 5x5 魔方练习',
  },
  ja: {
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    title: "Professor's Cube Solver 5x5x5 - オンライン 5x5 練習ソルバー",
    description:
      '合法な 5x5 キューブのスクランブルを練習し、生成スクランブルと手動履歴の検証済み逆再生を表示します。',
    keywords: '5x5 キューブ ソルバー, 5x5x5 ソルバー, Professor Cube ソルバー',
  },
  ko: {
    htmlLang: 'ko',
    ogLocale: 'ko_KR',
    title: "Professor's Cube Solver 5x5x5 - 온라인 5x5 연습 풀이",
    description:
      '합법적인 5x5 큐브 스크램블을 연습하고 생성된 스크램블과 수동 기록의 검증된 역재생 경로를 확인합니다.',
    keywords: '5x5 큐브 풀이, 5x5x5 솔버, 프로페서 큐브 솔버',
  },
  fr: {
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    title: "Professor's Cube Solver 5x5x5 - Solveur d'entraînement 5x5",
    description:
      "Entraînez-vous sur des mélanges valides de Professor's Cube 5x5 avec lecture inverse vérifiée pour les mélanges générés et l'historique manuel.",
    keywords: 'solveur 5x5, solveur Professor Cube, solveur 5x5x5, entraînement cube 5x5',
  },
}

const PYRAMINX_SEO_COPY: Record<Language, SeoCopy> = {
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].seo.puzzles.pyraminx,
  ru: EXTRA_LOCALES.ru.seo.puzzles.pyraminx,
  es: EXTRA_LOCALES.es.seo.puzzles.pyraminx,
  pt: EXTRA_LOCALES.pt.seo.puzzles.pyraminx,
  de: EXTRA_LOCALES.de.seo.puzzles.pyraminx,
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: 'Pyraminx Solver Online — Free 3D Solution Tool',
    description:
      'Free online Pyraminx solver in your browser. Generate legal scrambles, practice tip turns, and follow verified 3D Pyraminx solutions step by step.',
    keywords: 'Pyraminx solver online, online Pyraminx solver, Pyraminx solver, Pyraminx solution, WCA Pyraminx',
  },
  zh: {
    htmlLang: 'zh-Hans',
    ogLocale: 'zh_CN',
    title: 'Pyraminx Solver - 在线金字塔魔方求解器',
    description:
      '在线求解金字塔魔方打乱，使用浏览器本地求解、验证回放和专属记号说明。',
    keywords: '金字塔魔方求解器, Pyraminx 求解器, 在线金字塔魔方',
  },
  ja: {
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    title: 'Pyraminx Solver - オンライン ピラミンクス ソルバー',
    description:
      'ピラミンクスのスクランブルをブラウザ内で解き、検証済みの手順と専用記法を表示します。',
    keywords: 'Pyraminx ソルバー, ピラミンクス 解法, オンライン Pyraminx',
  },
  ko: {
    htmlLang: 'ko',
    ogLocale: 'ko_KR',
    title: 'Pyraminx Solver - 온라인 피라밍크스 풀이',
    description:
      '피라밍크스 스크램블을 브라우저에서 풀고 검증된 수순과 퍼즐 전용 표기법을 확인합니다.',
    keywords: '피라밍크스 풀이, Pyraminx solver, 온라인 피라밍크스',
  },
  fr: {
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    title: 'Pyraminx Solver - Solveur Pyraminx en ligne',
    description:
      'Résolvez des mélanges Pyraminx dans le navigateur avec lecture vérifiée et notation adaptée au puzzle.',
    keywords: 'solveur Pyraminx, Pyraminx en ligne, solution Pyraminx',
  },
}

const SKEWB_SEO_COPY: Record<Language, SeoCopy> = {
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].seo.puzzles.skewb,
  ru: EXTRA_LOCALES.ru.seo.puzzles.skewb,
  es: EXTRA_LOCALES.es.seo.puzzles.skewb,
  pt: EXTRA_LOCALES.pt.seo.puzzles.skewb,
  de: EXTRA_LOCALES.de.seo.puzzles.skewb,
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: 'Skewb Solver Online — Free 3D Solution Tool',
    description:
      'Free online Skewb solver in your browser. Practice corner-axis Skewb turns, scramble legally, and follow verified 3D solutions one move at a time.',
    keywords: 'Skewb solver online, online Skewb solver, Skewb solver, Skewb solution, WCA Skewb',
  },
  zh: {
    htmlLang: 'zh-Hans',
    ogLocale: 'zh_CN',
    title: 'Skewb Solver - 在线斜转魔方求解器',
    description:
      '在线求解 Skewb 斜转魔方打乱，使用浏览器本地求解、验证回放和专属记号说明。',
    keywords: 'Skewb 求解器, 斜转魔方求解器, 在线 Skewb 魔方',
  },
  ja: {
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    title: 'Skewb Solver - オンライン スキューブ ソルバー',
    description:
      'スキューブのスクランブルをブラウザ内で解き、検証済みの手順と専用記法を表示します。',
    keywords: 'Skewb ソルバー, スキューブ 解法, オンライン Skewb',
  },
  ko: {
    htmlLang: 'ko',
    ogLocale: 'ko_KR',
    title: 'Skewb Solver - 온라인 스큐브 풀이',
    description:
      '스큐브 스크램블을 브라우저에서 풀고 검증된 수순과 퍼즐 전용 표기법을 확인합니다.',
    keywords: '스큐브 풀이, Skewb solver, 온라인 스큐브',
  },
  fr: {
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    title: 'Skewb Solver - Solveur Skewb en ligne',
    description:
      'Résolvez des mélanges Skewb dans le navigateur avec lecture vérifiée et notation adaptée au Skewb.',
    keywords: 'solveur Skewb, Skewb en ligne, solution Skewb',
  },
}

const ARTICLE_URLS: Record<SeoArticlePage, string> = {
  how2x2: `${SITE_ORIGIN}/how-to-solve-a-2x2-rubiks-cube`,
  how4x4: `${SITE_ORIGIN}/how-to-solve-a-4x4-rubiks-cube`,
  cubeStats: `${SITE_ORIGIN}/how-many-people-can-solve-a-rubiks-cube`,
}

const ARTICLE_SEO_COPY: Record<SeoArticlePage, Record<Language, SeoCopy>> = {
  how2x2: englishOnly({
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: "How to Solve a 2x2 Rubik's Cube (Easy Guide)",
    description:
      "Learn how to solve a 2x2 Rubik's Cube step by step with our corner-only beginner method, common mistakes to avoid, and a free online 2x2 3D solver.",
    keywords:
      "how to solve a 2x2 Rubik's Cube, 2x2 Rubik's Cube guide, 2x2 cube method, pocket cube solver, 2x2 solver online",
  }),
  how4x4: englishOnly({
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: "How to Solve a 4x4 Rubik's Cube & Parity Guide",
    description:
      "Learn how to solve a 4x4 Rubik's Cube using the beginner reduction method—centers, edge pairing, OLL/PLL parity fixes, and an online 4x4 3D solver.",
    keywords:
      "how to solve a 4x4 Rubik's Cube, 4x4 Rubik's Cube guide, 4x4 parity, Rubik's Revenge tutorial, 4x4 cube solver online",
  }),
  cubeStats: englishOnly({
    htmlLang: 'en',
    ogLocale: 'en_US',
    title: "How Many People Can Solve a Rubik's Cube?",
    description:
      "Explore realistic estimates of how many people can solve a Rubik's Cube, why percentages vary, and how to learn your first 3x3 solve online.",
    keywords:
      "how many people can solve a Rubik's Cube, Rubik's Cube statistics, percentage of people who can solve a Rubik's Cube, cube solving ability",
  }),
}

const PUZZLE_SEO_COPY: Record<PuzzleId, Record<Language, SeoCopy>> = {
  '222': MINI_CUBE_SEO_COPY,
  '333': SEO_COPY,
  '444': REVENGE_CUBE_SEO_COPY,
  '555': PROFESSOR_CUBE_SEO_COPY,
  pyraminx: PYRAMINX_SEO_COPY,
  skewb: SKEWB_SEO_COPY,
}

function upsertMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.content = content
}

function upsertCanonical(url: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.rel = 'canonical'
    document.head.appendChild(element)
  }
  element.href = url
}

function isSeoArticlePage(page: SeoPage): page is SeoArticlePage {
  return Object.prototype.hasOwnProperty.call(ARTICLE_URLS, page)
}

function canonicalUrlForPage(page: SeoPage, puzzle: PuzzleId): string {
  if (isGame(page)) return page === 'learn' ? HOME_URL : HOME_URL + '?mode=' + page
  if (page === 'guide') return HOME_URL + '?mode=guide' + (puzzle === '333' ? '' : '&cube=' + puzzle)
  if (page === '333') return HOME_URL + '?mode=solve'
  if (page === 'about') return ABOUT_URL
  if (isSeoArticlePage(page)) return ARTICLE_URLS[page]
  return SITE_ORIGIN + getPuzzleDefinition(page).route
}

const landing: Record<Language, LandingSeo> = {
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].seo.landing,
  ru: EXTRA_LOCALES.ru.seo.landing,
  es: EXTRA_LOCALES.es.seo.landing,
  pt: EXTRA_LOCALES.pt.seo.landing,
  de: EXTRA_LOCALES.de.seo.landing,
  en: {
    title: "Rubik's Cube Solver Online — Free 3x3 3D Solver | SolveJoy",
    description: "Free online Rubik's Cube solver (3x3, 2x2, 4x4, 5x5, Pyraminx & Skewb) — no download. Scan 6 faces with your camera or enter colors for 3D animated moves.",
    solver: "Online 3x3 Rubik's Cube Solver — Free 3D & Scan",
    solverHeading: 'Online 3×3 Rubik’s Cube Solver',
    solveDescription: "Free online 3x3 Rubik's Cube solver with camera scan, color painter, and flat-net upload. Get an instant Kociemba solution and follow 3D turns step by step.",
    guide: "How to Solve a 3x3 Rubik's Cube in 7 Easy Steps",
    guideDescription: "Follow seven animated 3D stages from the white cross to the final corners. Replay every move, practice on a real 3x3 cube, and solve it step by step.",
  },
  zh: {
    title: '在线魔方求解器与三阶魔方入门教程 | SolveJoy',
    description: '拍下魔方六面或手动涂色，跟着 3D 动画一步步还原三阶魔方。从白色十字开始七关练习，还能玩二阶、四阶、五阶、金字塔和斜转魔方。',
    solver: '三阶魔方在线求解器',
    solveDescription: '拍摄六个面，直接在立体魔方上涂色，或导入十字形展开图。核对颜色后生成三阶魔方复原步骤，支持逐步跟转和自动播放。',
    guide: '三阶魔方怎么还原？七步动画教程',
    guideDescription: '从白色十字到最后一个角块，分七步学习三阶魔方复原。每步都能暂停、回看和跟转，也可以拿真魔方按示例摆好再独立练习。',
  },
  ja: {
    title: 'ルービックキューブの解き方と3Dソルバー | SolveJoy',
    description: '6面を撮影するか色を入力して、3×3キューブの解法をアニメで確認。白十字から7段階で練習し、ほかの5種類のパズルにも挑戦しよう。',
    solver: '3×3 ルービックキューブソルバー',
    solveDescription: '6面の撮影、色の入力、展開図の読み込みから選びましょう。色を確認し、3Dアニメで一手ずつ解きます。',
    guide: 'ルービックキューブの解き方を7段階で学ぶ',
    guideDescription: '白十字から最後の角まで、3×3の回し方をアニメで確認。止めたり戻したりしながら実物で練習できます。',
  },
  ko: {
    title: '루빅스 큐브 솔버와 3×3 초보자 가이드 | SolveJoy',
    description: '여섯 면을 촬영하거나 색을 입력하고 애니메이션을 따라 큐브를 맞춰요. 흰색 십자가부터 7단계로 연습하고 다른 퍼즐 5종에도 도전하세요.',
    solver: '3×3 루빅스 큐브 솔버',
    solveDescription: '6면 촬영, 색칠, 전개도 가져오기 중 하나를 고르세요. 색을 확인한 뒤 3D 애니메이션을 보고 한 수씩 풀어 보세요.',
    guide: '루빅스 큐브 맞추는 법 7단계',
    guideDescription: '흰색 십자가부터 마지막 꼭짓점까지 한 수씩 배워요. 일시 정지와 반복 재생으로 실제 큐브와 함께 연습하세요.',
  },
  fr: {
    title: 'Solveur Rubik’s Cube et tutoriel 3×3 | SolveJoy',
    description: 'Scanne les six faces ou indique les couleurs de ton Rubik’s Cube. Suis les animations en sept étapes et essaie cinq autres puzzles.',
    solver: 'Solveur de Rubik’s Cube 3×3',
    solveDescription: 'Scanne les six faces, colorie le cube ou importe son patron en croix. Vérifie les couleurs et regarde chaque mouvement en 3D.',
    guide: 'Comment résoudre un Rubik’s Cube en 7 étapes',
    guideDescription: 'De la croix blanche aux derniers coins, regarde et rejoue chaque geste en 3D. Prépare le même exemple sur ton cube pour t’entraîner.',
  },
}

const FAQ_HEADINGS: Record<Language, FaqHeadings> = {
  en: {
    home: 'Online Rubik’s Cube Solver FAQ',
    guide: '{puzzle} Guide FAQ',
    course: '3×3 Rubik’s Cube 7-Stage Course FAQ',
    game: 'Rubik’s Cube Challenge & Party FAQ',
    puzzle: '{puzzle} FAQ',
  },
  zh: {
    home: '在线魔方求解器常见问题',
    guide: '{puzzle}教程常见问题',
    course: '三阶魔方七关教程常见问题',
    game: '在线魔方玩法常见问题',
    puzzle: '{puzzle}常见问题',
  },
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].seo.faqHeadings,
  ja: LOCALE_UPGRADES.ja.faqHeadings,
  ko: LOCALE_UPGRADES.ko.faqHeadings,
  ru: EXTRA_LOCALES.ru.seo.faqHeadings,
  es: EXTRA_LOCALES.es.seo.faqHeadings,
  pt: EXTRA_LOCALES.pt.seo.faqHeadings,
  de: EXTRA_LOCALES.de.seo.faqHeadings,
  fr: LOCALE_UPGRADES.fr.faqHeadings,
}

export function faqHeading(page: SeoPage, puzzle: PuzzleId, language: Language): string {
  const headings = FAQ_HEADINGS[language]
  if (page === 'learn') return headings.home
  const idx = journey.indexOf(puzzle)
  const puzzleName = deskCopy[language].puzzleNames[idx]
  if (page === 'guide') return headings.guide.replace('{puzzle}', puzzleName)
  if (page === 'course') return headings.course
  if (isGame(page)) return headings.game
  return headings.puzzle.replace('{puzzle}', puzzleName)
}

export function pageMetadata(page: SeoPage, puzzle: PuzzleId, language: Language) {
  const t = (key: string) => translatedText(language, key)
  const home = landing[language]
  const ui = journeyCopy[language]
  const copy = isGame(page) ? gameMetadata(page, language) : page === 'guide' ? PUZZLE_SEO_COPY[puzzle][language]
    : page === 'about' ? ABOUT_SEO_COPY[language]
    : isSeoArticlePage(page) ? ARTICLE_SEO_COPY[page][language] : PUZZLE_SEO_COPY[page][language]
  let { title, description } = copy
  let heading = title.split(' | ')[0]
  if (page === 'learn') {
    title = home.title
    heading = deskCopy[language].learn
    description = home.description
  } else if (page === '333') {
    title = home.solver
    heading = home.solverHeading ?? home.solver
    description = home.solveDescription
  } else if (page === 'guide') {
    const name = ui.puzzles[journey.indexOf(puzzle)]
    heading = puzzle === '333' && language === 'en'
      ? "How to Solve a 3x3 Rubik's Cube: 7-Step 3D Guide"
      : guideHeading(language, puzzle, name)
    title = puzzle === '333' ? home.guide : heading
    description = puzzle === '333' ? home.guideDescription :
      [name, deskCopy[language].types[journey.indexOf(puzzle)], ui.trailIntro, ui.trailTips[journey.indexOf(puzzle)]].join(' ')
  } else if (page === 'about') {
    heading = t('about.heading')
  } else if (isSeoArticlePage(page)) {
    heading = SEO_ARTICLES[page].title
  } else if (!isGame(page)) {
    heading = t('practice.display.' + page)
  }
  if (!title.includes('SolveJoy')) title += ' | SolveJoy'
  const url = canonicalUrlForPage(page, puzzle)
  const puzzleFaq = ['faq.' + puzzle + '.solve', 'faq.' + puzzle + '.limits', 'faq.install']
    .map(key => ({ name: t(key + '.question'), text: t(key + '.answer') }))
  const questions = page === 'learn' ? homeQuestions[language]
    : page === 'guide' && puzzle === '333' ? homeQuestions[language].slice(1, 6)
    : page === '333' ? [...homeQuestions[language].slice(2, 5), ...puzzleFaq]
    : page === 'course' ? [homeQuestions[language][0], homeQuestions[language][5], homeQuestions[language][8]]
    : isGame(page) ? homeQuestions[language].slice(7)
    : page === 'about' || isSeoArticlePage(page) ? [] : puzzleFaq
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': isSeoArticlePage(page) ? 'Article' : page === 'about' ? 'AboutPage'
          : page === 'guide' ? 'LearningResource' : 'WebApplication',
        name: title, url, description, inLanguage: copy.htmlLang, image: HOME_URL + 'solvejoy-share.png',
        isAccessibleForFree: true,
        ...(isSeoArticlePage(page) ? {
          headline: title,
          dateModified: '2026-12-30',
          author: { '@type': 'Organization', name: 'SolveJoy' },
        } : {}),
        ...(!isSeoArticlePage(page) && page !== 'guide' && page !== 'about' ? {
          applicationCategory: ['GameApplication', 'EducationalApplication'], operatingSystem: 'Any',
        } : {}),
      },
      ...(page !== 'learn' ? [{
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'SolveJoy', item: HOME_URL },
          { '@type': 'ListItem', position: 2, name: heading, item: url },
        ],
      }] : []),
      ...(questions.length ? [{
        '@type': 'FAQPage',
        mainEntity: questions.map(({ name, text }) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
      }] : []),
    ],
  }
  return { ...copy, title, description, url, heading, questions, schema }
}

export function useSeoMetadata(page: SeoPage, puzzle: PuzzleId) {
  const { language } = useI18n()
  const meta = useMemo(() => pageMetadata(page, puzzle, language), [page, puzzle, language])
  useEffect(() => {
    document.documentElement.lang = meta.htmlLang
    document.title = meta.title
    upsertCanonical(meta.url)
    let script = document.querySelector<HTMLScriptElement>('script[data-page-schema]')
    if (!script) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.pageSchema = ''
      document.head.append(script)
    }
    script.textContent = JSON.stringify(meta.schema)
    upsertMeta('name', 'description', meta.description)
    upsertMeta('name', 'keywords', meta.keywords)
    upsertMeta('property', 'og:title', meta.title)
    upsertMeta('property', 'og:description', meta.description)
    upsertMeta('property', 'og:url', meta.url)
    upsertMeta('property', 'og:locale', meta.ogLocale)
    upsertMeta('name', 'twitter:title', meta.title)
    upsertMeta('name', 'twitter:description', meta.description)
  }, [meta])
  return meta
}
