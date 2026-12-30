import { appPath, routePath } from './appPath'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { FACES, SOLVED_STATE, setSticker, validateState } from './cube'
import type { Face } from './cube'
import { LANGUAGE_OPTIONS, useI18n } from './i18n'
import { homeQuestionHeading } from './homeQuestions'
import { deskCopy } from './deskCopy'
import { CubeNet } from './CubeNet'
import { parseMove } from './moves'
import type { ParsedMove } from './moves'
import { useSeoMetadata } from './seo'
import type { SeoPage } from './seo'
import { decodeStateFromHash, shareUrl } from './share'
import { SocialDialog } from './SocialShare'
import { getPuzzleDefinition, LIVE_PUZZLE_IDS } from './puzzles/catalog'
import type { PuzzleId } from './puzzles/types'
import {
  applyMoves,
  initSolver,
  isReachableState,
  isSolverReady,
  randomState,
  solve,
  solveTight,
  terminateSolver,
  cancelPendingSolves,
} from './solver'
import './App.css'
import CameraScanner from './CameraScanner'
import { BookOpen, Box, ChevronDown, Info, Palette, Plus, Route, Settings, UsersRound, Star, Trophy, Volume2, VolumeX } from 'lucide-react'
import { MoveCue } from './MoveCue'
import { partyLabels } from './partyLabels'
import { decodeRelay, encodeRelay, type Relay } from './party'
import { ThemeStrip } from './ThemeWorld'
import { CubeThemeContext, NotationContext, cubeThemes, notations, readPreference, rememberPreference } from './themes'
import { courseLabels } from './courseLabels'
import { lessonCopy } from './lessonCopy'
import { lessons, initialCube, linkedLesson } from './lessons'
import { LessonBoard, CubeStage } from './LessonBoard'
import { ManualTurns, NetImport, PaintTools, SolveActions, SolveDesk } from './SolveDesk'
import logo from './art/logo.svg'
import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import './Adventure.css'
import './ThemeWorld.css'
import { Explore, GameTabs, PuzzleIcon, PuzzleStrip, Walkthrough } from './Hub'
import { initialTrail, journeyCopy, journeyPath } from './journey'
import './Hub.css'
import './Workspace.css'

// The lesson cube only needs projection math. Defer WebGL and the other
// puzzles' solving engines until a player opens the corresponding tool.
const BlindGame = lazy(() => import('./BlindGame').then(m => ({ default: m.BlindGame })))
const LanternGame = lazy(() => import('./LanternGame').then(m => ({ default: m.LanternGame })))
const TrailGame = lazy(() => import('./TrailGame').then(m => ({ default: m.TrailGame })))
const PartyBoard = lazy(() => import('./PartyBoard').then(m => ({ default: m.PartyBoard })))
const PuzzleGuide = lazy(() => import('./PuzzleGuide'))
const CourseBoard = lazy(() => import('./CourseBoard').then(m => ({ default: m.CourseBoard })))
const Cube3D = lazy(() => import('./Cube3D').then(m => ({ default: m.Cube3D })))
const MiniCubeSolverPage = lazy(() => import('./MiniCubeSolverPage').then(m => ({ default: m.MiniCubeSolverPage })))
const Cube444SolverPage = lazy(() => import('./Cube444SolverPage').then(m => ({ default: m.Cube444SolverPage })))
const Cube555SolverPage = lazy(() => import('./Cube555SolverPage').then(m => ({ default: m.Cube555SolverPage })))
const PatternSolver = lazy(() => import('./PatternPuzzleSolverPage').then(m => ({ default: m.PatternSolver })))

type SolverStatus = 'initializing' | 'ready'
type SolveError = { message: string }
type PlaySpeed = 'slow' | 'normal' | 'fast'
type SolveMode = 'fast' | 'tight'
type TightInfo = { baseline: number; current: number }
type WorkspaceTab =
  | 'learn'
  | 'daily'
  | 'course'
  | 'party'
  | 'blind'
  | 'lantern'
  | 'trail'
  | 'scan'
  | 'mini2x2'
  | 'revenge4x4'
  | 'professor5x5'
  | 'pyraminx'
  | 'skewb'
  | 'solve'
  | 'steps'
  | 'about'
  | 'challenge'
  | 'replay'
  | 'profile'
  | 'how2x2'
  | 'how4x4'
  | 'cubeStats'
type SolveSurface = 'setup' | 'import' | 'manual' | 'ai' | 'paint'
type LearningStage = 'Cross' | 'F2L' | 'OLL' | 'PLL'
type LearningSubTab = 'Overview' | 'Cases' | 'Moves' | 'Tips'
type ChallengeMode = 'Speed' | 'No Hint' | 'Daily' | 'Random'
type UtilityPanel = 'themes' | 'help' | 'settings' | null
type ThemePreference = 'light' | 'focus'
type UserLevel = 'newcomer' | 'learner' | 'advanced' | 'player'

const SPEED_MS: Record<PlaySpeed, number> = {
  slow: 1500,
  normal: 700,
  fast: 500,
}

/** Soft deadline in the worker — between calls, stop trying to tighten further. */
const TIGHT_DEADLINE_MS = 6000
/** Hard deadline on the main thread. If a single cubejs.solve() call blows
 * through the soft deadline, the worker is terminated and we fall back to
 * the latest progress result. The worker is then re-initialised in the
 * background (~3s) so the next solve isn't penalised. */
const TIGHT_HARD_TIMEOUT_MS = 9000

const LS_MOVES_SAVED = 'rubiks-solver:moves-saved'
const LS_TIGHT_COUNT = 'rubiks-solver:tight-count'

type SolverWorkspaceTab = 'scan' | 'mini2x2' | 'revenge4x4' | 'professor5x5' | 'pyraminx' | 'skewb'
type SeoArticleTab = 'how2x2' | 'how4x4' | 'cubeStats'

const PUZZLE_ID_BY_SOLVER_TAB: Record<SolverWorkspaceTab, PuzzleId> = {
  scan: '333',
  mini2x2: '222',
  revenge4x4: '444',
  professor5x5: '555',
  pyraminx: 'pyraminx',
  skewb: 'skewb',
}

const SOLVER_TAB_BY_PUZZLE_ID: Record<PuzzleId, SolverWorkspaceTab> = {
  '222': 'mini2x2',
  '333': 'scan',
  '444': 'revenge4x4',
  '555': 'professor5x5',
  pyraminx: 'pyraminx',
  skewb: 'skewb',
}

const SEO_ARTICLE_ROUTES: Record<SeoArticleTab, string> = {
  how2x2: '/how-to-solve-a-2x2-rubiks-cube',
  how4x4: '/how-to-solve-a-4x4-rubiks-cube',
  cubeStats: '/how-many-people-can-solve-a-rubiks-cube',
}

const SEO_PAGE_BY_ARTICLE_TAB: Record<SeoArticleTab, SeoPage> = {
  how2x2: 'how2x2',
  how4x4: 'how4x4',
  cubeStats: 'cubeStats',
}

const LESSON_STARS = 'rubiks-solver:lesson-stars'

const SOLVER_NAV_ITEMS: readonly {
  id: SolverWorkspaceTab
  labelKey: string
  group: 'cube' | 'wca'
}[] = [
  { id: 'mini2x2', labelKey: 'tabs.2x2', group: 'cube' },
  { id: 'revenge4x4', labelKey: 'tabs.4x4', group: 'cube' },
  { id: 'professor5x5', labelKey: 'tabs.5x5', group: 'cube' },
  { id: 'pyraminx', labelKey: 'tabs.pyraminx', group: 'wca' },
  { id: 'skewb', labelKey: 'tabs.skewb', group: 'wca' },
]

const GUIDE_PUZZLE_IDS = LIVE_PUZZLE_IDS
const ABOUT_PUZZLE_FACT_IDS = ['entry', 'solve', 'playback'] as const

type SeoArticle = {
  kicker: string
  title: string
  intro: string
  primaryCta: {
    label: string
    href: string
    target: WorkspaceTab
  }
  highlights: string[]
  sections: {
    title: string
    body: string
    items?: string[]
  }[]
  related: {
    label: string
    href: string
    target: WorkspaceTab
  }[]
}

const SEO_ARTICLES: Record<SeoArticleTab, SeoArticle> = {
  how2x2: {
    kicker: '2x2 beginner guide',
    title: "How to Solve a 2x2 Rubik's Cube",
    intro:
      'The 2x2 cube is a corner-only puzzle: there are no edge pieces and no fixed center stickers, so the solve is about placing and twisting eight corners.',
    primaryCta: {
      label: 'Open the 2x2 solver',
      href: '/2x2x2-solver',
      target: 'mini2x2',
    },
    highlights: [
      'A 2x2 solve is shorter than a 3x3 solve, but corner tracking matters more.',
      'Use legal random scrambles before practicing algorithms.',
      'Follow playback to connect each move to a corner change.',
    ],
    sections: [
      {
        title: '2x2 method at a glance',
        body:
          'A simple beginner path is to solve one layer, orient the last-layer corners, then permute those corners until every side matches.',
        items: [
          'Choose one face color and build the first layer with all four corners aligned.',
          'Keep the solved layer on the bottom while you turn the top corners.',
          'Use short right-hand or left-hand triggers to twist corners without losing the first layer.',
          'Finish by cycling the last-layer corners into the correct positions.',
        ],
      },
      {
        title: 'Common 2x2 mistakes',
        body:
          'Most failed 2x2 solves come from treating it like a tiny 3x3. Instead, track corner orientation and corner position separately.',
        items: [
          'Do not look for edge pieces; the puzzle only has corners.',
          'Do not assume colors have fixed centers, because the 2x2 has no visible centers.',
          'If one corner looks twisted by itself, recheck the full state before blaming the algorithm.',
        ],
      },
      {
        title: 'Practice with playback',
        body:
          'Use the online 2x2 solver to generate legal scrambles, run the browser solver, and step through the route while watching the preview.',
      },
    ],
    related: [
      { label: 'Read the 4x4 guide', href: '/how-to-solve-a-4x4-rubiks-cube', target: 'how4x4' },
      { label: 'Try the 3x3 solver', href: '/?mode=solve', target: 'scan' },
    ],
  },
  how4x4: {
    kicker: '4x4 beginner guide',
    title: "How to Solve a 4x4 Rubik's Cube",
    intro:
      'The beginner 4x4 route is reduction: solve the centers, pair the edges, then finish it like a 3x3 while watching for parity.',
    primaryCta: {
      label: 'Open the 4x4 practice solver',
      href: '/4x4x4-solver',
      target: 'revenge4x4',
    },
    highlights: [
      'A 4x4 solve becomes easier once you reduce it into a 3x3-like state.',
      '4x4 centers are movable, so color scheme matters early.',
      'Parity can appear on 4x4 even when your 3x3 method is correct.',
    ],
    sections: [
      {
        title: '4x4 method at a glance',
        body:
          'Start by making six solid centers, pair all twelve edge pairs, then solve the reduced cube with the 3x3 method you already know.',
        items: [
          'Build opposite centers first so the color scheme stays consistent.',
          'Pair matching edge pieces before treating the cube as a 3x3.',
          'Keep wide moves like Uw and Rw in your notation so your practice history remains reversible.',
        ],
      },
      {
        title: 'Parity cases to expect',
        body:
          'A 4x4 has no fixed centers and can reach states that look impossible on a 3x3. The two common beginner surprises are OLL parity and PLL parity.',
        items: [
          'OLL parity usually looks like one flipped last-layer edge pair.',
          'PLL parity usually looks like two pieces need to swap after the 3x3 solve is nearly done.',
          'Parity is not a broken cube; it is part of even-layer cube solving.',
        ],
      },
      {
        title: 'Use SolveJoy honestly',
        body:
          'The 4x4 page is a known-history practice solver. It can replay generated scrambles and tracked manual histories, but it does not claim arbitrary 4x4 state solving.',
      },
    ],
    related: [
      { label: 'Open the 2x2 guide', href: '/how-to-solve-a-2x2-rubiks-cube', target: 'how2x2' },
      { label: 'Try the 3x3 solver', href: '/?mode=solve', target: 'scan' },
    ],
  },
  cubeStats: {
    kicker: 'Cube solving statistics',
    title: "How Many People Can Solve a Rubik's Cube?",
    intro:
      'There is no single official live count of how many people can solve a Rubik\'s Cube, so published numbers should be treated as estimates rather than precise measurements.',
    primaryCta: {
      label: 'Try the 3x3 solver',
      href: '/?mode=solve',
      target: 'scan',
    },
    highlights: [
      'Solving once, solving from memory, and speedcubing are separate milestones.',
      'Common estimates vary because they measure different levels of ability.',
      'Online tutorials make the group larger over time, but not easy to count precisely.',
    ],
    sections: [
      {
        title: 'Why the number is hard to measure',
        body:
          'Cube solving ability is rarely tracked in a standardized global survey, and people define success differently.',
        items: [
          'Some counts include anyone who solved once with instructions.',
          'Some people can solve a cube from memory but do not compete.',
          'Online tutorials and solver apps keep changing how many people can learn.',
        ],
      },
      {
        title: 'What counts as being able to solve it',
        body:
          'A practical definition is solving a scrambled 3x3 to completion without needing the cube to be reset by someone else.',
        items: [
          'Beginner solvers may use a printed method or app guidance.',
          'Independent solvers can finish from memory, even if slowly.',
          'Speedcubers optimize inspection, recognition, algorithms, and turning speed.',
        ],
      },
      {
        title: 'How to join that group',
        body:
          'Start with a simple method, practice on legal scrambles, and use visual playback when you want to understand what a move changed.',
      },
    ],
    related: [
      { label: 'Learn with the 2x2 guide', href: '/how-to-solve-a-2x2-rubiks-cube', target: 'how2x2' },
      { label: 'Read the 4x4 guide', href: '/how-to-solve-a-4x4-rubiks-cube', target: 'how4x4' },
    ],
  },
}

function isSolverWorkspaceTab(tab: WorkspaceTab): tab is SolverWorkspaceTab {
  return Object.prototype.hasOwnProperty.call(PUZZLE_ID_BY_SOLVER_TAB, tab)
}

function isSeoArticleTab(tab: WorkspaceTab): tab is SeoArticleTab {
  return Object.prototype.hasOwnProperty.call(SEO_ARTICLE_ROUTES, tab)
}

function puzzleIdForTab(tab: WorkspaceTab): PuzzleId | null {
  return isSolverWorkspaceTab(tab) ? PUZZLE_ID_BY_SOLVER_TAB[tab] : null
}

const LEARNING_STAGES: readonly LearningStage[] = ['Cross', 'F2L', 'OLL', 'PLL']
const LEARNING_SUBTABS: readonly LearningSubTab[] = ['Overview', 'Cases', 'Moves', 'Tips']
const CHALLENGE_MODES: readonly ChallengeMode[] = ['Speed', 'No Hint', 'Daily', 'Random']

const LEARNING_CASES = [
  {
    case_id: 'F2L_01',
    stage: 'F2L',
    pattern: 'Corner-edge pair in top layer',
    moves: ['U', 'R', "U'"],
    difficulty: 2,
    alias: 'Insert Pair',
    highlights: [8, 11]
  },
  {
    case_id: 'OLL_01',
    stage: 'OLL',
    pattern: 'Top cross missing',
    moves: ['F', 'R', 'U', "R'", "U'", "F'"],
    difficulty: 3,
    alias: 'F (Sexy Move) F\'',
    highlights: [1, 3, 5, 7]
  },
  {
    case_id: 'PLL_01',
    stage: 'PLL',
    pattern: 'Adjacent corner swap',
    moves: ['R', 'U', "R'", 'F', 'R', "F'"],
    difficulty: 4,
    alias: 'T-Perm (partial)',
    highlights: [0, 2, 6, 8]
  },
] as const

const LS_PRODUCT_HISTORY = 'rubiks-solver:product-history'
const LS_PRODUCT_PB = 'rubiks-solver:product-challenge-pb'
const LS_PRODUCT_RECORDS = 'rubiks-solver:product-challenge-records'

const USER_LEVELS: readonly { id: UserLevel; labelKey: string; descriptionKey: string }[] = [
  { id: 'newcomer', labelKey: 'user.newcomer', descriptionKey: 'user.newcomer.desc' },
  { id: 'learner', labelKey: 'user.learner', descriptionKey: 'user.learner.desc' },
  { id: 'advanced', labelKey: 'user.advanced', descriptionKey: 'user.advanced.desc' },
  { id: 'player', labelKey: 'user.player', descriptionKey: 'user.player.desc' },
]

function getLocalStorage(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    const storage = window.localStorage
    if (
      typeof storage?.getItem !== 'function' ||
      typeof storage?.setItem !== 'function'
    ) {
      return null
    }
    return storage
  } catch {
    return null
  }
}

function readNumber(key: string): number {
  try {
    const raw = getLocalStorage()?.getItem(key) ?? null
    const n = raw ? parseInt(raw, 10) : 0
    return Number.isFinite(n) ? n : 0
  } catch {
    return 0
  }
}

function writeNumber(key: string, value: number) {
  try {
    getLocalStorage()?.setItem(key, String(value))
  } catch {
    // Ignore storage quota / privacy mode failures.
  }
}

function readStringArray(key: string): string[] {
  try {
    const raw = getLocalStorage()?.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

function writeStringArray(key: string, value: string[]) {
  try {
    getLocalStorage()?.setItem(key, JSON.stringify(value.slice(0, 12)))
  } catch {
    // Ignore storage quota / privacy mode failures.
  }
}

function nowMs(): number {
  return Date.now()
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString()
}

function formatTime(ms: number): string {
  return new Date(ms).toLocaleTimeString()
}

function countFaces(input: string): Record<Face, number> {
  const counts = Object.fromEntries(FACES.map((face) => [face, 0])) as Record<Face, number>
  for (const ch of input) {
    if (FACES.includes(ch as Face)) counts[ch as Face]++
  }
  return counts
}

function readInitialState(): string {
  if (typeof window === 'undefined') return SOLVED_STATE
  return decodeStateFromHash(window.location.hash) ?? initialCube
}

function guidePath(id: PuzzleId) {
  return appPath('/?mode=guide' + (id === '333' ? '' : '&cube=' + id))
}

function linkedGuide() {
  const id = new URLSearchParams(window.location.search).get('cube')
  return LIVE_PUZZLE_IDS.find(p => p === id) ?? '333'
}

function readInitialTab(): WorkspaceTab {
  if (typeof window === 'undefined') return 'scan'
  const pathname = routePath(window.location.pathname)
  if (pathname === '/about') return 'about'
  const matchedArticle = (Object.keys(SEO_ARTICLE_ROUTES) as SeoArticleTab[]).find((id) => {
    return SEO_ARTICLE_ROUTES[id].replace(/\/+$/, '') === pathname
  })
  if (matchedArticle) return matchedArticle
  const matchedPuzzle = (Object.keys(SOLVER_TAB_BY_PUZZLE_ID) as PuzzleId[]).find((id) => {
    const route = getPuzzleDefinition(id).route.replace(/\/+$/, '')
    return route === pathname
  })
  if (matchedPuzzle && matchedPuzzle !== '333') return SOLVER_TAB_BY_PUZZLE_ID[matchedPuzzle]
  const mode = new URLSearchParams(window.location.search).get('mode')
  if (mode === 'party' || mode === 'blind' || mode === 'lantern' || mode === 'trail') return mode
  if (mode === 'course') return 'course'
  if (mode === 'guide') return 'steps'
  if (mode === 'daily') return 'daily'
  if (mode === 'solve' || decodeStateFromHash(window.location.hash)) return 'scan'
  return 'learn'
}

function pathForTab(tab: WorkspaceTab) {
  return appPath(routeForTab(tab))
}

function routeForTab(tab: WorkspaceTab): string {
  if (tab === 'scan') return '/?mode=solve'
  if (tab === 'party' || tab === 'blind' || tab === 'lantern' || tab === 'trail') return '/?mode=' + tab
  if (tab === 'course') return '/?mode=course'
  if (tab === 'steps') return '/?mode=guide'
  if (tab === 'daily') return '/?mode=daily'
  if (tab === 'about') return '/about'
  if (isSeoArticleTab(tab)) return SEO_ARTICLE_ROUTES[tab]
  if (tab in PUZZLE_ID_BY_SOLVER_TAB) {
    return getPuzzleDefinition(PUZZLE_ID_BY_SOLVER_TAB[tab as SolverWorkspaceTab]).route
  }
  return '/'
}

function seoPageForTab(tab: WorkspaceTab, activePuzzleId: PuzzleId): SeoPage {
  if (tab === 'steps') return 'guide'
  if (tab === 'about') return 'about'
  if (isSeoArticleTab(tab)) return SEO_PAGE_BY_ARTICLE_TAB[tab]
  if (tab === 'learn' || tab === 'course' || tab === 'party' || tab === 'daily'
    || tab === 'blind' || tab === 'lantern' || tab === 'trail') return tab
  return activePuzzleId
}

function readParty(): Relay {
  const hash = typeof window === 'undefined' ? '' : window.location.hash
  return decodeRelay(hash.match(/^#play=(.*)$/)?.[1] ?? '') ?? {
    level: 0, players: 1, moves: [], theme: readPreference('party-skin', cubeThemes) ?? 'plush',
  }
}

function partyPath(game: Relay) {
  return pathForTab('party') + '#play=' + encodeRelay(game)
}

function App() {
  const { language, setLanguage, t } = useI18n()
  const [state, setState] = useState(readInitialState)
  const [solverStatus, setSolverStatus] = useState<SolverStatus>(
    isSolverReady() ? 'ready' : 'initializing',
  )
  const desk = deskCopy[language]
  const [flatPaint, setFlatPaint] = useState(false)
  const [paintColor, setPaintColor] = useState<Face | null>('U')
  const [paintHistory, setPaintHistory] = useState<string[]>([])
  const [moves, setMoves] = useState<string[] | null>(null)
  const [solveMode, setSolveMode] = useState<SolveMode | null>(null)
  const [tightInfo, setTightInfo] = useState<TightInfo | null>(null)
  const [solveBusy, setSolveBusy] = useState<SolveMode | null>(null)
  const [solveError, setSolveError] = useState<SolveError | null>(null)
  const [stepIndex, setStepIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)
  const [playSpeed, setPlaySpeed] = useState<PlaySpeed>('normal')
  const [shareFeedback, setShareFeedback] = useState<string | null>(null)
  const [shareCard, setShareCard] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(readInitialTab)
  const [guidePuzzleId, setGuidePuzzleId] = useState<PuzzleId>(() => activeTab === 'steps' ? linkedGuide() : puzzleIdForTab(activeTab) ?? '333')
  const [utilityPanel, setUtilityPanel] = useState<UtilityPanel>(null)
  const [solverMenuOpen, setSolverMenuOpen] = useState(false)
  const [themePreference, setThemePreference] = useState<ThemePreference>('light')
  const copy = lessonCopy[language]
  const [cleared, setCleared] = useState(() => {
    const stars = readStringArray(LESSON_STARS)
    return lessons.map((_, i) => i).filter(i => stars.includes(String(i)))
  })
  const [level, setLevel] = useState(() => linkedLesson(window.location.search)
    ?? Math.max(0, lessons.findIndex((_, i) => !cleared.includes(i))))
  const [lessonAttempt, setLessonAttempt] = useState(0)
  const [sound, setSound] = useState(false)
  const [userLevel, setUserLevel] = useState<UserLevel>('newcomer')
  const [showNotation, setShowNotation] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  const [manualMoves, setManualMoves] = useState<string[]>([])
  const [feedback, setFeedback] = useState<'correct' | 'error' | 'repairable' | null>(null)
  const [learningStage, setLearningStage] = useState<LearningStage>('F2L')
  const [learningSubTab, setLearningSubTab] = useState<LearningSubTab>('Overview')
  const [challengeMode, setChallengeMode] = useState<ChallengeMode>('Speed')
  const [practiceMessage, setPracticeMessage] = useState<string | null>(null)
  const [practiceCaseId, setPracticeCaseId] = useState<string | null>(null)
  const [solveStartedAt, setSolveStartedAt] = useState<number | null>(null)
  const [solveFinishedAt, setSolveFinishedAt] = useState<number | null>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [productHistory, setProductHistory] = useState(() => readStringArray(LS_PRODUCT_HISTORY))
  const [challengeRecords, setChallengeRecords] = useState(() => readStringArray(LS_PRODUCT_RECORDS))
  const [challengePb, setChallengePb] = useState(() => readNumber(LS_PRODUCT_PB) || 48)
  const [challengeStartedAt, setChallengeStartedAt] = useState<number | null>(null)
  const [replayIndex, setReplayIndex] = useState(0)
  const [solveSurface, setSolveSurface] = useState<SolveSurface>('setup')
  const [savedTotals, setSavedTotals] = useState({
    movesSaved: readNumber(LS_MOVES_SAVED),
    tightCount: readNumber(LS_TIGHT_COUNT),
  })
  const [showScanner, setShowScanner] = useState(false)

  const [courseInput, setCourseInput] = useState<string>()
  const [skin, setSkin] = useState(() => readPreference('skin', cubeThemes) ?? 'classic')
  const [notation, setNotation] = useState(() => readPreference('notation', notations) ?? 'dual')
  const [party, setParty] = useState(readParty)
  const [partyVersion, setPartyVersion] = useState(0)
  const partyUi = partyLabels[language]
  const hub = journeyCopy[language]
  const [trailId, setTrailId] = useState<PuzzleId>(initialTrail)
  const blindProgress = useRef('')
  const inParty = activeTab === 'party'
  const teamPage = activeTab === 'party' || activeTab === 'blind' || activeTab === 'lantern' ? activeTab : null
  const solverId = puzzleIdForTab(activeTab)
  const world = inParty ? party.theme : activeTab === 'blind' ? 'cosmos' : activeTab === 'lantern' ? 'lunar' : skin
  function updateParty(next: Relay) {
    setParty(next)
    window.history.replaceState(null, '', partyPath(next))
  }
  const inCourse = activeTab === 'course'
  const learning = activeTab === 'learn' || activeTab === 'daily' || inCourse || !!teamPage || activeTab === 'trail'
  const activePuzzleId = activeTab === 'trail' ? trailId : learning ? '333' : solverId ?? guidePuzzleId

  const metadata = useSeoMetadata(seoPageForTab(activeTab, activePuzzleId), activePuzzleId)

  const describeMoveText = (move: ParsedMove) => {
    const face = t(`face.name.${move.face}`)
    if (move.turns === 1) return t('move.clockwise', { face })
    if (move.turns === -1) return t('move.counter', { face })
    return t('move.double', { face })
  }

  useEffect(() => {
    if (!isSolverReady()) {
      initSolver().then(() => setSolverStatus('ready')).catch(() => {})
    }
  }, [])

  // stateRef tracks the latest committed state so async solve handlers can
  // detect whether the cube changed during their await window and discard
  // stale results.
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])
  const clearedRef = useRef(cleared)
  useEffect(() => {
    clearedRef.current = cleared
  }, [cleared])
  const solveBusyRef = useRef<SolveMode | null>(null)
  useEffect(() => {
    solveBusyRef.current = solveBusy
  }, [solveBusy])
  const tightHardTimerRef = useRef<number | null>(null)
  const clearTightHardTimer = useCallback(() => {
    if (tightHardTimerRef.current !== null) {
      window.clearTimeout(tightHardTimerRef.current)
      tightHardTimerRef.current = null
    }
  }, [])
  useEffect(() => () => {
    clearTightHardTimer()
  }, [clearTightHardTimer])

  const timerActive = activeTab === 'solve' && (
    (solveStartedAt !== null && solveFinishedAt === null) || challengeStartedAt !== null
  )
  useEffect(() => {
    if (!timerActive) return
    const id = window.setInterval(() => setCurrentTime(nowMs()), 1000)
    return () => window.clearInterval(id)
  }, [timerActive])

  const setStateAndClearMoves = useCallback((next: string) => {
    // If a solve is in flight when the cube state changes (random scramble,
    // reset, sticker edit, paste, drop), cancel the pending request.
    // The worker will discard the result when it eventually finishes.
    clearTightHardTimer()
    if (solveBusyRef.current) {
      cancelPendingSolves()
      setSolveBusy(null)
      setTightInfo(null)
    }
    stateRef.current = next
    setState(next)
    setMoves(null)
    setSolveMode(null)
    setTightInfo(null)
    setSolveError(null)
    setStepIndex(0)
    setAutoPlay(false)
    setActiveTab('scan')
    setManualMoves([])
    setSolveStartedAt(null)
    setSolveFinishedAt(null)
    setReplayIndex(0)
    setSolveSurface('setup')
    setFeedback(null)
    setPracticeMessage(null)
    setPracticeCaseId(null)
  }, [clearTightHardTimer])

  useEffect(() => {
    function handlePopState() {
      const nextTab = readInitialTab()
      if (nextTab === 'learn') {
        const lesson = linkedLesson(window.location.search)
        setLevel(lesson ?? Math.max(0, lessons.findIndex((_, i) => !clearedRef.current.includes(i))))
      }
      if (nextTab === 'daily' || nextTab === 'learn') setLessonAttempt(v => v + 1)
      if (nextTab === 'steps') setGuidePuzzleId(linkedGuide())
      if (nextTab === 'trail') setTrailId(initialTrail())
      if (nextTab === 'party') {
        setParty(readParty())
        setPartyVersion(v => v + 1)
      }
      const shared = decodeStateFromHash(window.location.hash)
      if (shared && nextTab === 'scan') setStateAndClearMoves(shared)
      setCourseInput(undefined)
      setActiveTab(nextTab)
      setAutoPlay(false)
      setShowScanner(false)
      setShareCard(null)
      setSolverMenuOpen(false)
      setUtilityPanel(null)
      const nextPuzzleId = puzzleIdForTab(nextTab)
      if (nextPuzzleId) setGuidePuzzleId(nextPuzzleId)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [setStateAndClearMoves])

  // Keyboard nav through the solution.
  useEffect(() => {
    if (!moves?.length || (activeTab !== 'scan' && activeTab !== 'solve') || showScanner || utilityPanel) return
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          (target.tagName === 'BUTTON' && e.key === ' ') ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        setAutoPlay(false)
        setStepIndex((i) => Math.min(moves!.length, i + 1))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setAutoPlay(false)
        setStepIndex((i) => Math.max(0, i - 1))
      } else if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault()
        setAutoPlay((p) => !p)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [moves, activeTab, showScanner, utilityPanel])

  // Auto-play tick.
  useEffect(() => {
    if (!autoPlay || !moves || stepIndex >= moves.length) return
    const id = window.setTimeout(() => {
      const nextStep = Math.min(moves.length, stepIndex + 1)
      setStepIndex(nextStep)
      if (nextStep >= moves.length) setAutoPlay(false)
    }, SPEED_MS[playSpeed])
    return () => window.clearTimeout(id)
  }, [autoPlay, stepIndex, moves, playSpeed])

  const validation = validateState(state)
  const reachable = useMemo(() => isReachableState(state), [state])
  const canSolve = validation.ok && reachable && solverStatus === 'ready' && !solveBusy

  const displayState = moves ? applyMoves(state, moves.slice(0, stepIndex)) : state
  const upcomingMove =
    moves && stepIndex < moves.length ? parseMove(moves[stepIndex]) : null

  async function solveFastForState(
    requestState: string,
    options: { stayOnCurrentTab?: boolean } = {},
  ) {
    setSolveError(null)
    setMoves(null)
    setSolveMode(null)
    setTightInfo(null)
    setStepIndex(0)
    setAutoPlay(false)
    setSolveBusy('fast')
    try {
      const result = await solve(requestState)
      // Belt-and-suspenders: if the cube changed under us (and the worker
      // wasn't terminated for some reason), don't apply stale moves.
      if (stateRef.current !== requestState) return
      setMoves(result)
      setSolveMode('fast')
      setSolveSurface(result.length ? 'ai' : 'setup')
      if (!options.stayOnCurrentTab) setActiveTab('solve')
      const startedAt = nowMs()
      setCurrentTime(startedAt)
      setSolveStartedAt(startedAt)
      setSolveFinishedAt(null)
      setFeedback('correct')
    } catch (err) {
      if (stateRef.current !== requestState) return
      const message = err instanceof Error ? err.message : String(err)
      if (message !== 'Solver cancelled') setSolveError({ message })
    } finally {
      setSolveBusy(null)
    }
  }

  async function handleSolveFast() {
    await solveFastForState(state, { stayOnCurrentTab: activeTab === 'scan' })
  }

  async function handleSolveTight() {
    setSolveError(null)
    setMoves(null)
    setSolveMode(null)
    setTightInfo(null)
    setStepIndex(0)
    setAutoPlay(false)
    setSolveBusy('tight')

    const requestState = state
    let baseline = 0
    let latestProgress: string[] | null = null
    let timedOut = false

    // Hard timeout: if a single solve() call inside the worker blows past
    // the soft deadline (~6s) we terminate the worker and recover with the
    // best progress we've heard so far.
    clearTightHardTimer()
    const hardTimer = window.setTimeout(() => {
      tightHardTimerRef.current = null
      timedOut = true
      terminateSolver()
      if (stateRef.current === requestState) {
        if (latestProgress) {
          setMoves(latestProgress)
          setSolveMode('tight')
          setSolveSurface(latestProgress.length ? 'ai' : 'setup')
          setTightInfo({ baseline, current: latestProgress.length })
          const saved = Math.max(0, baseline - latestProgress.length)
          if (saved > 0) bumpSavedTotals(saved)
        } else {
          setSolveError({
            message: `Tight solve timed out after ${TIGHT_HARD_TIMEOUT_MS / 1000}s with no result. Try Solve (fast) or Random scramble.`,
          })
        }
      }
      setSolveBusy(null)
      setSolverStatus('initializing')
      initSolver().then(() => setSolverStatus('ready')).catch(() => {})
    }, TIGHT_HARD_TIMEOUT_MS)
    tightHardTimerRef.current = hardTimer

    try {
      const result = await solveTight(requestState, {
        deadlineMs: TIGHT_DEADLINE_MS,
        onProgress: ({ moves: m, phase }) => {
          if (stateRef.current !== requestState) return
          if (phase === 'baseline' || baseline === 0) baseline = m.length
          latestProgress = m
          setTightInfo({ baseline, current: m.length })
        },
      })
      clearTightHardTimer()
      if (timedOut) return
      if (stateRef.current !== requestState) return
      setMoves(result)
      setSolveMode('tight')
      setSolveSurface(result.length ? 'ai' : 'setup')
      const startedAt = nowMs()
      setCurrentTime(startedAt)
      setSolveStartedAt(startedAt)
      setSolveFinishedAt(null)
      setFeedback('correct')
      setTightInfo({ baseline: baseline || result.length, current: result.length })
      const saved = Math.max(0, (baseline || result.length) - result.length)
      if (saved > 0) bumpSavedTotals(saved)
    } catch (err) {
      clearTightHardTimer()
      if (timedOut) return
      if (stateRef.current !== requestState) return
      const message = err instanceof Error ? err.message : String(err)
      if (message !== 'Solver cancelled') setSolveError({ message })
    } finally {
      if (!timedOut) setSolveBusy(null)
    }
  }

  function bumpSavedTotals(saved: number) {
    const newSaved = savedTotals.movesSaved + saved
    const newCount = savedTotals.tightCount + 1
    writeNumber(LS_MOVES_SAVED, newSaved)
    writeNumber(LS_TIGHT_COUNT, newCount)
    setSavedTotals({ movesSaved: newSaved, tightCount: newCount })
  }

  function handleCancelTight() {
    clearTightHardTimer()
    terminateSolver()
    setSolveBusy(null)
    setTightInfo(null)
    setSolverStatus('initializing')
    initSolver().then(() => setSolverStatus('ready')).catch(() => {})
  }

  function shareCube(cube: string) {
    setAutoPlay(false)
    setShareCard(cube)
  }

  async function copyCurrentLink(cube: string) {
    try {
      await navigator.clipboard.writeText(shareUrl(cube, window.location.origin + import.meta.env.BASE_URL))
      setShareFeedback(t('share.copied'))
      window.setTimeout(() => setShareFeedback(null), 2500)
    } catch {
      shareCube(cube)
    }
    setUtilityPanel(null)
  }

  function manualSetStep(next: number) {
    setAutoPlay(false)
    setStepIndex(next)
    if (moves && next >= moves.length && !solveFinishedAt) {
      const finishedAt = nowMs()
      setCurrentTime(finishedAt)
      setSolveFinishedAt(finishedAt)
      const entry = `${formatDate(finishedAt)}: solved in ${moves.length} moves`
      const nextHistory = [entry, ...productHistory].slice(0, 12)
      setProductHistory(nextHistory)
      writeStringArray(LS_PRODUCT_HISTORY, nextHistory)
      if (challengeStartedAt) finishChallenge()
    }
  }

  const noHintChallengeActive = challengeStartedAt !== null && challengeMode === 'No Hint'
  const showStepMode =
    activeTab === 'solve' &&
    !!moves &&
    moves.length > 0 &&
    !noHintChallengeActive
  const isProductPage = activeTab === 'challenge' || activeTab === 'replay' || activeTab === 'profile'
  const faceCounts = countFaces(state)
  const repairMessage = !validation.ok
    ? FACES.some(f => faceCounts[f] !== 9) ? desk.balance + ' ' +
      FACES.filter(f => faceCounts[f] !== 9).map(f => t('face.color.' + f) + ' ' + faceCounts[f] + '/9').join(' · ') : desk.centers
    : desk.invalid
  const hasRepairSuggestion = !validation.ok && state.length === 54
  const canRequestSolve = canSolve && !noHintChallengeActive
  const validationOk = validation.ok && reachable
  const manualComplete = solveSurface === 'manual' && [...state].every(
    (color, i) => color === state[Math.floor(i / 9) * 9 + 4],
  )
  const validationMessage = !validation.ok
    ? t('validation.invalid', { reason: validation.reason })
    : !reachable
      ? t('validation.unreachable')
      : activeTab === 'scan'
        ? t('validation.readyToSolve')
        : t('validation.valid')
  const replayMoves = moves?.length ? moves : manualMoves
  const currentReplayMove = replayMoves[replayIndex] ?? null
  const solvedPercent = moves?.length
    ? Math.round((Math.min(stepIndex, moves.length) / moves.length) * 100)
    : validation.ok
      ? Math.round([...state].filter((face, i) => face === state[9 * Math.floor(i / 9) + 4]).length * 100 / 54)
      : 0
  const aiRouteVisible = !!moves && moves.length > 0 && !noHintChallengeActive
  const solveStage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // File pickers can scroll the focused input into the middle of the screen.
    const stage = solveStage.current
    if (aiRouteVisible && stage && stage.getBoundingClientRect().top < 0) {
      stage.scrollIntoView({ block: 'start' })
    }
  }, [aiRouteVisible])
  const solveElapsedSeconds =
    solveStartedAt === null
      ? 0
      : Math.max(0, Math.round(((solveFinishedAt ?? currentTime) - solveStartedAt) / 1000))
  function handleRandomScramble() {
    switchTab('scan')
    const next = randomState()
    setStateAndClearMoves(next)
    setSolveSurface('setup')
  }

  function handleResetScan() {
    setStateAndClearMoves(SOLVED_STATE)
    if (solveSurface === 'paint') {
      setPaintHistory(steps => [...steps.slice(-53), state])
      setSolveSurface('paint')
    }
  }

  function handleManualMove(face: string, undo = false) {
    try {
      if (practiceCaseId) {
        const caseData = LEARNING_CASES.find(c => c.case_id === practiceCaseId)
        if (caseData) {
          const expectedMove = caseData.moves[manualMoves.length]
          if (expectedMove && !expectedMove.startsWith(face)) {
            setFeedback('error')
            setPracticeMessage(`Wrong turn! Expected ${expectedMove}, not ${face}.`)
            return
          }
        }
      }

      const next = applyMoves(state, face)
      stateRef.current = next
      setState(next)
      setMoves(null)
      setSolveMode(null)
      setStepIndex(0)
      setManualMoves((items) => undo ? items.slice(0, -1) : [...items, face])
      setSolveSurface('manual')
      setFeedback(validateState(next).ok ? 'correct' : 'error')
      if (practiceCaseId) {
        const caseData = LEARNING_CASES.find(c => c.case_id === practiceCaseId)
        if (caseData && manualMoves.length + 1 >= caseData.moves.length) {
          setPracticeMessage('Case completed successfully!')
          setPracticeCaseId(null)
        } else {
          setPracticeMessage(null)
        }
      }
    } catch {
      setFeedback('error')
    }
  }

  function startChallenge(mode: ChallengeMode) {
    setChallengeMode(mode)
    const next = randomState()
    setStateAndClearMoves(next)
    setActiveTab('solve')
    const startedAt = nowMs()
    setCurrentTime(startedAt)
    setSolveStartedAt(startedAt)
    setChallengeStartedAt(startedAt)
    const record = `${mode}: started ${formatTime(startedAt)}`
    const nextRecords = [record, ...challengeRecords].slice(0, 12)
    setChallengeRecords(nextRecords)
    writeStringArray(LS_PRODUCT_RECORDS, nextRecords)
  }

  function startCasePractice(caseId: string) {
    const caseData = LEARNING_CASES.find(c => c.case_id === caseId)
    if (!caseData) return
    const inverseMoves = [...caseData.moves].reverse().map(m => m.endsWith("'") ? m[0] : (m.endsWith("2") ? m : m + "'"))
    const practiceState = applyMoves(SOLVED_STATE, inverseMoves)
    setStateAndClearMoves(practiceState)
    setPracticeCaseId(caseId)
    setPracticeMessage(`Practice started: ${caseData.alias || caseId}. Do ${caseData.moves.join(' ')}`)
    setActiveTab('solve')
  }

  function handleRotateView() {
    setShareFeedback('3D preview is draggable.')
    window.setTimeout(() => setShareFeedback(null), 2500)
  }

  function choosePuzzle(id: PuzzleId, play: boolean) {
    if (play) setTrailId(id)
    switchTab(play ? 'trail' : SOLVER_TAB_BY_PUZZLE_ID[id], id)
  }

  function switchTab(tab: WorkspaceTab, trailPuzzle = trailId, guide = activePuzzleId) {
    setCourseInput(undefined)
    setUtilityPanel(null)
    setAutoPlay(false)
    setShowScanner(false)
    setShareCard(null)
    setSolveError(null)
    if (tab !== 'scan' && tab !== 'solve' && solveBusyRef.current) {
      clearTightHardTimer()
      cancelPendingSolves()
      setSolveBusy(null)
      setTightInfo(null)
    }
    if (document.documentElement.scrollTop > 0) window.scrollTo(0, 0)
    const nextPuzzleId = puzzleIdForTab(tab)
    if (nextPuzzleId) setGuidePuzzleId(nextPuzzleId)
    if (tab === 'steps') setGuidePuzzleId(guide)
    setActiveTab(tab)
    setSolverMenuOpen(false)
    if (typeof window !== 'undefined') {
      if (activeTab === 'blind') blindProgress.current = window.location.hash
      const nextPath = tab === 'party' ? partyPath(party)
        : tab === 'blind' ? pathForTab(tab) + blindProgress.current
        : tab === 'steps' ? guidePath(guide)
        : tab === 'trail' ? appPath(journeyPath(trailPuzzle, true)) : pathForTab(tab)
      const currentFull = window.location.pathname + window.location.search + window.location.hash
      if (currentFull !== nextPath) {
        window.history.pushState(null, '', nextPath)
        if (tab === 'daily') setLessonAttempt(v => v + 1)
      }
    }
    if (tab === 'solve' && validation.ok && !moves && solverStatus === 'ready') {
      setFeedback('correct')
    }
  }

  function openGuideForPuzzle(puzzleId: PuzzleId) {
    switchTab('steps', trailId, puzzleId)
  }

  function paintTile(index: number) {
    if (!paintColor) return setPaintColor(state[index] as Face)
    if (state[index] === paintColor) return
    setPaintHistory(steps => [...steps.slice(-53), state])
    setStateAndClearMoves(setSticker(state, index, paintColor))
    setSolveSurface('paint')
  }

  function undoPaint() {
    if (!paintHistory.length) return
    setStateAndClearMoves(paintHistory[paintHistory.length - 1])
    setPaintHistory(steps => steps.slice(0, -1))
    setSolveSurface('paint')
  }

  function handleScannerComplete(nextState: string) {
    setPaintHistory([])
    setFlatPaint(false)
    setPaintColor('U')
    switchTab('scan')
    setStateAndClearMoves(nextState)
    setShowScanner(false)
    setSolveSurface('paint')
  }

  function recordReplayStep(delta: number) {
    setReplayIndex((index) => {
      if (replayMoves.length === 0) return 0
      return Math.max(0, Math.min(replayMoves.length - 1, index + delta))
    })
  }

  function finishChallenge() {
    const elapsed = challengeStartedAt
      ? Math.max(1, Math.round((nowMs() - challengeStartedAt) / 1000))
      : challengePb
    const label = `${challengeMode}: ${elapsed}s, ${manualMoves.length || moves?.length || 0} moves`
    const nextRecords = [label, ...challengeRecords].slice(0, 12)
    setChallengeRecords(nextRecords)
    writeStringArray(LS_PRODUCT_RECORDS, nextRecords)
    if (elapsed < challengePb) {
      setChallengePb(elapsed)
      writeNumber(LS_PRODUCT_PB, elapsed)
    }
    setChallengeStartedAt(null)
    setPracticeMessage(`Challenge complete: ${label}`)
  }

  function navigate(tab: WorkspaceTab, label: string, icon?: ReactNode, group = false) {
    return (
      <a key={tab} href={pathForTab(tab)} aria-label={label} title={label} aria-current={activeTab === tab ? 'page' : group ? 'location' : undefined}
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          switchTab(tab)
        }}>
        {icon}{label}
      </a>
    )
  }

  function selectLevel(index: number | 'daily' | 'course') {
    if (index === 'course') return switchTab('course')
    if (index !== 'daily') setLevel(index)
    if (index === level && activeTab === 'learn') setLessonAttempt(v => v + 1)
    switchTab(index === 'daily' ? 'daily' : 'learn')
  }

  function solveActions(cube: string) {
    function begin(surface: SolveSurface) {
      switchTab('scan')
      if (learning || moves) setStateAndClearMoves(cube)
      setSolveSurface(surface)
    }
    return (
      <SolveActions onCamera={() => setShowScanner(true)} onImport={() => begin('import')}
        quick={learning} onManual={() => begin('manual')}
        onSolve={() => {
          begin('setup')
          void solveFastForState(cube, { stayOnCurrentTab: true })
        }}
        onPaint={() => handleScannerComplete(cube)} valid={learning || validationOk}
        onClose={!learning && (solveSurface === 'paint' || solveSurface === 'manual')
          ? () => setSolveSurface('setup') : undefined}
        canSolve={learning ? solverStatus === 'ready' && !solveBusy : canRequestSolve}
        busy={!!solveBusy} ready={solverStatus === 'ready'} />
    )
  }

  return (
    <CubeThemeContext.Provider value={world}>
    <NotationContext.Provider value={notation}>
    <main data-world={world} data-page={activeTab} data-has-strip={!!teamPage || !!solverId || activeTab === 'trail'} className={`app-shell adventure ${learning || activeTab === 'scan' ? 'sky-home' : ''} theme-${themePreference} ${reducedMotion ? 'reduce-motion' : ''}`}
      onKeyDown={event => {
        if (event.key === 'Escape') { setUtilityPanel(null); setSolverMenuOpen(false) }
      }}>
      {showScanner && <CameraScanner onComplete={handleScannerComplete} onCancel={() => setShowScanner(false)}
        onPaint={() => handleScannerComplete(displayState)} />}

      <header className="game-header" aria-label={t('app.workspace')}>
        <div className="site-brand"><a href={appPath('/')} aria-label={'SolveJoy · ' + copy.learn} title={copy.learn}
          onClick={e => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            e.preventDefault()
            switchTab('learn')
          }}>
          <img src={logo} alt="" /><span className="brand-name">Solve<span>Joy</span>
            <small>Rubik’s Cube Solver</small>
          </span>
        </a></div>
        <nav className="task-nav">
          {navigate('course', hub.course, <Route />)}
          {navigate('party', hub.party, <UsersRound />, !!teamPage)}
          <div className="choose-cube" onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) setSolverMenuOpen(false)
          }}>
            {navigate('scan', hub.solve, <Box />, !!solverId)}
            <button aria-label={t('tabs.allSolvers')} title={hub.menu}
              aria-controls="mobile-solver-tray" aria-expanded={solverMenuOpen}
              onClick={() => { setSolverMenuOpen(open => !open); setUtilityPanel(null) }}><ChevronDown /></button>
            <section id="mobile-solver-tray" aria-label={hub.menu} hidden={!solverMenuOpen}>
              <strong>{hub.menu}</strong>
              {navigate('scan', '3×3', <PuzzleIcon id="333" />)}
              {SOLVER_NAV_ITEMS.map(({ id, labelKey }) =>
                navigate(id, t(labelKey), <PuzzleIcon id={PUZZLE_ID_BY_SOLVER_TAB[id]} />))}
              {navigate('daily', copy.daily, <Trophy />)}
              {navigate('about', t('tabs.about'), <Info />)}
            </section>
          </div>
          <a href={guidePath(activePuzzleId)} className="guide-link" aria-label={desk.guide} title={desk.guide}
            aria-current={activeTab === 'steps' ? 'page' : undefined}
            onClick={e => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              switchTab('steps')
            }}><BookOpen /><span>{desk.guide}</span></a>
        </nav>
        <div className="game-tools" aria-label={t('app.utilities')}>
          {(activeTab === 'learn' || activeTab === 'daily') && <a href="#path" title={copy.earned} aria-label={copy.earned + ' ' + cleared.length}
            onClick={e => {
              e.preventDefault()
              if (!learning) switchTab('learn')
              window.requestAnimationFrame(() => document.getElementById('path')?.scrollIntoView({ block: 'center' }))
            }}><Star fill="currentColor" />{cleared.length}</a>}
          {!teamPage && activeTab !== 'trail' && (learning || activeTab === 'scan') &&
            <button aria-label={partyUi.skin} title={partyUi.skin} aria-expanded={utilityPanel === 'themes'}
              onClick={() => { setUtilityPanel(utilityPanel === 'themes' ? null : 'themes'); setSolverMenuOpen(false) }}><Palette /></button>}
          {learning && <button aria-label={copy.sound} title={copy.sound} aria-pressed={sound}
            onClick={() => setSound(!sound)}>{sound ? <Volume2 /> : <VolumeX />}</button>}
          <button title={t('settings.settings')} aria-label={t('settings.settings')} aria-expanded={utilityPanel === 'help' || utilityPanel === 'settings'}
            onClick={() => { setUtilityPanel(utilityPanel === 'settings' || utilityPanel === 'help' ? null : 'settings'); setSolverMenuOpen(false) }}><Settings /></button>
        </div>
      </header>

      {utilityPanel && (
        <section className="utility-popover panel" role="dialog" aria-label={utilityPanel}>
          <div className="card-title-row">
            <h2>{utilityPanel === 'themes' ? partyUi.skin : utilityPanel === 'help' ? t('utility.helpTitle') : t('utility.settingsTitle')}</h2>
            <button onClick={() => setUtilityPanel(null)}>{t('utility.close')}</button>
          </div>
          {utilityPanel === 'themes' ? (
            <div className="theme-popup"><ThemeStrip select={choice => {
              setSkin(choice)
              rememberPreference('skin', choice)
              setUtilityPanel(null)
            }} /></div>
          ) : utilityPanel === 'help' ? (
            <div className="help-grid">
              <p>{t('utility.help.1')}</p>
              <p>{t('utility.help.2')}</p>
              <p>{t('utility.help.3')}</p>
              <p>{t('utility.help.4')}</p>
              {activeTab === 'scan' && validation.ok && <button onClick={() => copyCurrentLink(displayState)}>{t('utility.copyShareLink')}</button>}
            </div>
          ) : (
            <div className="settings-grid">
              <fieldset className="notation-choice">
                <legend>{partyUi.style}</legend>
                {notations.map((choice, i) => <button key={choice} aria-pressed={notation === choice}
                  onClick={() => { setNotation(choice); rememberPreference('notation', choice) }}>
                  {partyUi.styles[i]}
                </button>)}
              </fieldset>
              <label>
                {t('settings.language')}
                <select
                  value={language}
                  onChange={(event) => setLanguage(event.target.value as typeof language)}
                >
                  {LANGUAGE_OPTIONS.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.nativeName}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={showNotation}
                  onChange={(event) => setShowNotation(event.target.checked)}
                />
                {t('settings.showNotation')}
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={(event) => setReducedMotion(event.target.checked)}
                />
                {t('settings.reduceMotion')}
              </label>
              <label>
                <input type="checkbox" checked={themePreference === 'focus'}
                  onChange={event => setThemePreference(event.target.checked ? 'focus' : 'light')} />
                {t('settings.theme')}
              </label>
              <button onClick={() => setUtilityPanel('help')}>{t('settings.help')}</button>
              <div className="segmented-row">
                {USER_LEVELS.map((level) => (
                  <button
                    key={level.id}
                    className={userLevel === level.id ? 'active' : ''}
                    onClick={() => setUserLevel(level.id)}
                    title={t(level.descriptionKey)}
                  >
                    {t(level.labelKey)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {shareCard && <SocialDialog kind="cube" cube={shareCard} title={t('share.title')}
        url={shareUrl(shareCard, window.location.origin + import.meta.env.BASE_URL)} close={() => setShareCard(null)} />}
      {(shareFeedback || solveError) && (
        <section className="notice-strip">
          {shareFeedback && <p className="share-feedback">{shareFeedback}</p>}
          {solveError && <p className="error">{solveError.message}</p>}
          {solveError && <button onClick={() => setSolveError(null)}>{t('utility.close')}</button>}
        </section>
      )}

      {teamPage && <GameTabs active={teamPage} go={switchTab} />}
      {solverId && <PuzzleStrip id={solverId} play={false} choose={choosePuzzle} />}
      <Suspense fallback={<div className="solver-loading" role="status">{t('practice.status.loading')}…</div>}>
      {activeTab === 'blind' ? (
        <BlindGame reducedMotion={reducedMotion} sound={sound} paused={!!utilityPanel} onExit={() => switchTab('party')} />
      ) : activeTab === 'lantern' ? (
        <LanternGame reducedMotion={reducedMotion} sound={sound} paused={!!utilityPanel} onExit={() => switchTab('party')} />
      ) : activeTab === 'trail' ? (
        <TrailGame key={trailId} id={trailId} reducedMotion={reducedMotion} sound={sound} paused={!!utilityPanel}
          choose={choosePuzzle} onTeam={() => switchTab('blind')} />
      ) : inParty ? (
        <PartyBoard key={partyVersion} game={party} update={updateParty} reducedMotion={reducedMotion} sound={sound} paused={!!utilityPanel} />
      ) : inCourse ? (
        <CourseBoard reducedMotion={reducedMotion} sound={sound} input={courseInput} paused={!!utilityPanel} />
      ) : learning ? (
        <LessonBoard key={activeTab + level + ':' + lessonAttempt} daily={activeTab === 'daily'} level={level}
          reducedMotion={reducedMotion} sound={sound} cleared={cleared} onLevel={selectLevel}
          explore={<Explore go={switchTab} choose={choosePuzzle} />} renderActions={solveActions}
          onShare={shareCube} onEarn={index => {
            if (cleared.includes(index)) return
            const next = [...cleared, index]
            setCleared(next)
            try {
              writeStringArray(LESSON_STARS, next.map(String))
            } catch {
              // Keep playing in memory if the browser cannot persist progress.
            }
          }} />
      ) : activeTab === 'scan' ? (
        <div className="play-space solve-space" ref={solveStage} data-surface={aiRouteVisible ? 'route' : solveSurface}>
          {solveSurface === 'paint' && flatPaint ? (
            <div className="edit-flat">
              <CubeNet state={state} editable onChange={paintTile} />
            </div>
          ) : <CubeStage state={displayState} onShare={validationOk ? shareCube : undefined}
            onMove={!moves?.length && validationOk && !solveBusy && (solveSurface === 'setup' || solveSurface === 'manual') ? handleManualMove : undefined}
            onPaint={solveSurface === 'paint' && !solveBusy ? paintTile : undefined}
            reducedMotion={reducedMotion} highlightFace={upcomingMove?.face}
            guidanceMove={aiRouteVisible ? moves?.[stepIndex] : undefined} />}
          <SolveDesk route={aiRouteVisible} onReset={handleResetScan} onScramble={handleRandomScramble}
            surface={solveSurface} onClose={() => setSolveSurface('setup')} invalid={!validationOk}
            message={solveSurface === 'import' ? undefined : !validationOk ? repairMessage
              : moves?.length === 0 || manualComplete ? copy.solved
              : solveSurface === 'setup' ? desk.ready : undefined}>
            {aiRouteVisible && moves ? (
              <section className="playback" aria-label={desk.route}>
                <div aria-label={t('main.playbackDock')}>
                  <Solution moves={moves} stepIndex={stepIndex} setStepIndex={manualSetStep}
                    autoPlay={autoPlay} setAutoPlay={setAutoPlay} playSpeed={playSpeed} setPlaySpeed={setPlaySpeed} />
                </div>
                <button className="text-button" onClick={() => setStateAndClearMoves(displayState)}>{t('utility.close')}</button>
              </section>
            ) : solveSurface === 'import' ? (
              <NetImport onClose={() => setSolveSurface('setup')} onReview={handleScannerComplete}
                onSolve={next => {
                  setStateAndClearMoves(next)
                  void solveFastForState(next, { stayOnCurrentTab: true })
                }} />
            ) : (
              <>
                {solveSurface === 'paint' && <PaintTools state={state} paint={paintColor} select={setPaintColor}
                  flat={flatPaint} toggle={() => setFlatPaint(!flatPaint)}
                  undo={paintHistory.length ? undoPaint : undefined} />}
                {solveSurface === 'manual' && <ManualTurns moves={manualMoves} onMove={handleManualMove}
                  onUndo={move => handleManualMove(move, true)} />}
                {solveActions(state)}
                {userLevel !== 'newcomer' && solveSurface === 'setup' && (
                  solveBusy === 'tight'
                    ? <button className="text-button" onClick={handleCancelTight}>{t('solve.cancel')}</button>
                    : <button className="text-button" disabled={!canRequestSolve} onClick={handleSolveTight}
                        title={t('solve.tightTitle', { seconds: TIGHT_DEADLINE_MS / 1000 })}>{t('solve.tightest')}</button>
                )}
              </>
            )}
            {solveSurface === 'setup' && <button className="text-button course-entry" disabled={!validationOk || !!solveBusy} onClick={() => {
              switchTab('course')
              setCourseInput(displayState)
            }}><Route />{courseLabels[language].use}</button>}
          </SolveDesk>
        </div>
      ) : activeTab === 'steps' ? (
        <PuzzleGuide selectedPuzzleId={guidePuzzleId} onSelectPuzzle={openGuideForPuzzle}
          onOpenPuzzle={id => choosePuzzle(id, false)} onTry={id => choosePuzzle(id, true)}
          onCourse={() => switchTab('course')} reducedMotion={reducedMotion} />
      ) : isSeoArticleTab(activeTab) ? (
        <SeoArticlePage articleId={activeTab} onNavigate={switchTab} />
      ) : activeTab === 'about' ? (
        <AboutPage
          onOpenGuide={openGuideForPuzzle}
          onOpenPuzzle={(puzzleId) => switchTab(SOLVER_TAB_BY_PUZZLE_ID[puzzleId])}
          onOpenArticle={switchTab}
          onOpenSolver={() => switchTab('scan')}
        />
      ) : activeTab === 'mini2x2' ? (
        <MiniCubeSolverPage />
      ) : activeTab === 'revenge4x4' ? (
        <Cube444SolverPage />
      ) : activeTab === 'professor5x5' ? (
        <Cube555SolverPage />
      ) : activeTab === 'pyraminx' || activeTab === 'skewb' ? (
        <PatternSolver key={activeTab} puzzle={activeTab} />
      ) : isProductPage ? (
        <ProductPage
          activeTab={activeTab}
          challengeMode={challengeMode}
          challengePb={challengePb}
          challengeRecords={challengeRecords}
          challengeStartedAt={challengeStartedAt}
          faceCounts={faceCounts}
          learningStage={learningStage}
          learningSubTab={learningSubTab}
          manualMoves={manualMoves}
          moves={moves}
          practiceMessage={practiceMessage}
          productHistory={productHistory}
          replayIndex={replayIndex}
          replayMoves={replayMoves}
          solvedPercent={solvedPercent}
          onChallengeStart={startChallenge}
          onFinishChallenge={finishChallenge}
          onLearningStage={setLearningStage}
          onLearningSubTab={setLearningSubTab}
          onPracticeCase={startCasePractice}
          onReplayStep={recordReplayStep}
        />
      ) : (
      <section className={`workspace workspace-${activeTab} ${showStepMode ? 'workspace-has-steps' : ''}`}>
        <section className="stage-panel panel">
          <div className="stage-toolbar">
            <div>
              <div className="panel-heading compact">
                <span className="step-badge">{activeTab === 'solve' ? '2' : '1'}</span>
                <div>
                  <h2>
                    {activeTab === 'solve'
                      ? t('stage.solveCoach')
                        : showStepMode
                          ? t('stage.followSolution')
                          : t('stage.editNet')}
                  </h2>
                  <p>
                    {activeTab === 'solve'
                      ? t('stage.solveDescription')
                        : showStepMode
                      ? t('stage.followDescription')
                      : t('stage.paintDescription')}
                  </p>
                </div>
              </div>
            </div>
              <div className="tool-buttons">
                <button onClick={handleRotateView}>{t('stage.rotateView')}</button>
                <button onClick={() => shareCube(state)}>{t('stage.share')}</button>
              </div>
          </div>

          {activeTab === 'solve' ? (
            <div className="solve-coach-stage">
              <div className="coach-cube">
                <Cube3D 
                  state={displayState} 
                  highlights={practiceCaseId ? LEARNING_CASES.find(c => c.case_id === practiceCaseId)?.highlights : undefined} 
                />
              </div>
              <div className="coach-card">
                <strong>
                  {currentReplayMove ? t('coach.nextMove', { move: currentReplayMove }) : t('coach.ready')}
                </strong>
                <p className="status-message">
                  {solveMode === 'tight'
                    ? t('coach.tight', { count: moves?.length ?? 0 })
                    : noHintChallengeActive
                    ? t('coach.noHintActive')
                    : upcomingMove
                    ? describeMoveText(upcomingMove)
                    : moves?.length
                      ? t('coach.allApplied')
                      : t('coach.useSolve')}
                </p>
                <div className="coach-stats">
                  <span>{t('coach.progress', { percent: solvedPercent })}</span>
                  <span>{t('coach.manualMoves', { count: manualMoves.length })}</span>
                  <span>{t('coach.timer', { seconds: solveElapsedSeconds })}</span>
                </div>
                <section className="operation-controls-panel" aria-label={t('controls.operation')}>
                  <div className="operation-title-row">
                    <h2>{t('controls.operation')}</h2>
                    <span>{t('controls.moves', { count: manualMoves.length })}</span>
                  </div>
                  <div className="manual-controls">
                    {FACES.map((face) => (
                      <button key={face} onClick={() => handleManualMove(face)}>
                        {face}
                      </button>
                    ))}
                  </div>
                <div className="operation-meta">
                  <span>{t('controls.timer', { seconds: solveElapsedSeconds })}</span>
                  <span>{t('controls.progress', { percent: solvedPercent })}</span>
                  {challengeStartedAt && (
                    <span>
                      {challengeMode}
                      {noHintChallengeActive ? ` ${t('controls.noHints')}` : ''}
                    </span>
                  )}
                </div>
                {practiceMessage && <p className="practice-hint" style={{ color: 'var(--blue-deep)', fontWeight: 'bold' }}>{practiceMessage}</p>}
                {feedback && <p className={`feedback ${feedback}`}>{t('controls.status', { status: feedback })}</p>}
              </section>
            </div>
          </div>
        ) : null}

          {showStepMode && (
            <Solution
              moves={moves}
              stepIndex={stepIndex}
              setStepIndex={manualSetStep}
              autoPlay={autoPlay}
              setAutoPlay={setAutoPlay}
              playSpeed={playSpeed}
              setPlaySpeed={setPlaySpeed}
            />
          )}

        </section>

        <aside className="inspector-stack">
          {activeTab !== 'solve' && (
          <section className="preview-panel panel">
            <div className="panel-heading compact">
              <span className="step-badge">3</span>
              <div>
                <h2>{t('preview.heading')}</h2>
                <p>{t('preview.description')}</p>
              </div>
            </div>
            <div className="cube-3d">
              <Cube3D state={displayState} />
            </div>
          </section>
          )}

          <section className={`validation-card ${validationOk ? 'valid' : 'invalid'}`}>
            <strong>{t('validation.heading')}</strong>
            <p>{validationMessage}</p>
            {hasRepairSuggestion && (
              <p className="repair-hint">{t('validation.repairHint')}</p>
            )}
          </section>

          {!moves && (
            <section className="solve-actions">
              <button
                className="primary"
                disabled={!canRequestSolve}
                onClick={handleSolveFast}
                title={
                  !validation.ok
                    ? validation.reason
                    : !reachable
                      ? t('solve.unreachableTitle')
                    : noHintChallengeActive
                      ? t('solve.noHintTitle')
                      : t('solve.fastTitle')
                }
              >
                {solveBusy === 'fast' ? t('solve.solving') : t('solve.solve')}
              </button>
              {userLevel !== 'newcomer' && (
                <>
                  <button
                    className="secondary"
                    disabled={!canRequestSolve}
                    onClick={handleSolveTight}
                    title={
                      !reachable
                          ? t('solve.unreachableTitle')
                        : noHintChallengeActive
                        ? t('solve.noHintTitle')
                        : t('solve.tightTitle', { seconds: TIGHT_DEADLINE_MS / 1000 })
                    }
                  >
                    {solveBusy === 'tight' ? t('solve.tightening') : t('solve.tightest')}
                  </button>
                  {solveBusy === 'tight' && tightInfo && (
                    <span className="tight-progress">
                      {t('solve.tightProgress', {
                        baseline: tightInfo.baseline,
                        current: tightInfo.current,
                      })}
                    </span>
                  )}
                  {solveBusy === 'tight' && (
                    <button className="cancel" onClick={handleCancelTight}>
                      {t('solve.cancel')}
                    </button>
                  )}
                </>
              )}
            </section>
          )}

          {moves && moves.length > 0 && !noHintChallengeActive && (
            <section className="algorithm-card panel">
              <div className="card-title-row">
                <h2>{t('algorithm.heading')}</h2>
                <button onClick={() => copyCurrentLink(state)}>{t('algorithm.copy')}</button>
              </div>
              <div className="compact-moves">
                {moves.slice(0, 10).map((move, index) => (
                  <span key={`${move}-${index}`} className={index === stepIndex ? 'current' : ''}>
                    {move}
                  </span>
                ))}
              </div>
              <p>
                {t('algorithm.step', {
                  current: Math.min(stepIndex + 1, moves.length),
                  total: moves.length,
                })}
              </p>
            </section>
          )}

          {noHintChallengeActive ? (
            <section className="learn-card panel muted-card">
              <h2>{t('learn.noHintMode')}</h2>
              <p>{t('learn.noHintDescription')}</p>
            </section>
          ) : (
            <section className="learn-card panel">
              <h2>{t('learn.notes')}</h2>
              <ul>
                <li>{t('learn.note.1')}</li>
                <li>{t('learn.note.2')}</li>
                <li>{t('learn.note.3')}</li>
              </ul>
            </section>
          )}
        </aside>
      </section>
      )}

      </Suspense>
      {activeTab === 'learn' && <Walkthrough onTry={selectLevel} reducedMotion={reducedMotion} />}
      <footer className="footer-grid">
        {activeTab === 'blind' || activeTab === 'lantern' ? (
          <section className="how-to panel how-to-footer">
            <h1>{metadata.heading}</h1>
            <p>{hub.teamText[activeTab === 'blind' ? 1 : 2]}</p><p>{hub.shareNote}</p>
          </section>
        ) : activeTab === 'trail' ? (
          <section className="how-to panel how-to-footer">
            <h1>{metadata.heading}</h1><p>{hub.trailIntro}</p>
            <ol>{hub.trailTips.map((tip, i) => <li key={tip}>{hub.puzzles[i]} · {tip}</li>)}</ol>
          </section>
        ) : inParty ? (
          <section className="how-to panel how-to-footer">
            <h1>{metadata.heading}</h1>
            <ol><li>{partyUi.learn}</li><li>{partyUi.together}</li><li>{partyUi.real}</li></ol>
          </section>
        ) : inCourse ? (
          <section className="how-to panel how-to-footer">
            <h1>{metadata.heading}</h1>
            <ol>
              <li>{courseLabels[language].introText}</li>
              <li>{courseLabels[language].hold} {courseLabels[language].follow}</li>
              <li>{courseLabels[language].soloText}</li>
            </ol>
          </section>
        ) : solverId ? <HowToPlay activePuzzleId={activePuzzleId} className="how-to-footer" /> : null}
        {metadata.questions.length > 0 && <section className="help-questions">
          <h2>{activeTab === 'learn' ? homeQuestionHeading[language] : t('faq.summary')}</h2>
          {metadata.questions.map(({ name, text }) =>
            <details key={name}>
              <summary>{name}<Plus aria-hidden /></summary>
              <p>{text}</p>
            </details>)}
        </section>}
        {showNotation && !!(solverId || inCourse || activeTab === 'steps') && <Notation activePuzzleId={activePuzzleId} />}
        <SeoResourceLinks onNavigate={target => target === 'steps' ? openGuideForPuzzle('333') : switchTab(target)} />
        {activeTab === 'solve' && moves && moves.length === 0 && (
          <p className="already-solved">{t('footer.alreadySolved')}</p>
        )}
        {moves && moves.length > 0 && solveMode === 'tight' && tightInfo && tightInfo.baseline > tightInfo.current && (
          <p className="tight-banner">
            {t('footer.tightBanner', {
              current: tightInfo.current,
              saved: tightInfo.baseline - tightInfo.current,
            })}
          </p>
        )}
        {savedTotals.tightCount > 0 && (
          <p className="saved-counter">
            {t('footer.savedCounter', {
              saved: savedTotals.movesSaved,
              count: savedTotals.tightCount,
            })}
          </p>
        )}
      </footer>
    </main>
    </NotationContext.Provider>
    </CubeThemeContext.Provider>
  )
}

function HowToPlay({
  activePuzzleId,
  className = '',
}: {
  activePuzzleId: PuzzleId
  className?: string
}) {
  const { t } = useI18n()
  return (
    <section className={`how-to panel ${className}`.trim()}>
      <h2>{t('how.heading', { puzzle: t(`puzzle.${activePuzzleId}.shortName`) })}</h2>
      <ol>
        <li>{t(`how.${activePuzzleId}.step.1`)}</li>
        <li>{t(`how.${activePuzzleId}.step.2`)}</li>
        <li>{t(`how.${activePuzzleId}.step.3`)}</li>
      </ol>
    </section>
  )
}

function SeoArticlePage({
  articleId,
  onNavigate,
}: {
  articleId: SeoArticleTab
  onNavigate: (tab: WorkspaceTab) => void
}) {
  const article = SEO_ARTICLES[articleId]
  return (
    <article className="seo-article-page">
      <section className="seo-article-hero panel">
        <div>
          <span className="about-kicker">{article.kicker}</span>
          <h1>{article.title}</h1>
          <p>{article.intro}</p>
        </div>
        <a
          className="seo-article-cta"
          href={appPath(article.primaryCta.href)}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            onNavigate(article.primaryCta.target)
          }}
        >
          {article.primaryCta.label}
        </a>
      </section>

      <section className="seo-article-layout">
        <div className="seo-article-main">
          {article.sections.map((section) => (
            <section key={section.title} className="seo-article-section panel">
              <h2>{section.title}</h2>
              <p>{section.body}</p>
              {section.items && (
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <aside className="seo-article-sidebar">
          <section className="seo-article-card panel">
            <h2>Quick notes</h2>
            <ul>
              {article.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </section>
          <section className="seo-article-card panel">
            <h2>Related pages</h2>
            <div className="seo-link-list">
              {article.related.map((link) => (
                <a
                  key={link.href}
                  href={appPath(link.href)}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    onNavigate(link.target)
                  }}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        </aside>
      </section>
    </article>
  )
}

function SeoResourceLinks({ onNavigate }: { onNavigate: (tab: WorkspaceTab) => void }) {
  const { language } = useI18n()
  const resourceIds: SeoArticleTab[] = ['how2x2', 'how4x4', 'cubeStats']
  return (
    <section className="seo-resources panel">
      <h2>{lessonCopy[language].resources}</h2>
      <div className="seo-link-list">
        <a href={guidePath('333')} onClick={event => {
          if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
          event.preventDefault()
          onNavigate('steps')
        }}>{journeyCopy[language].meta[1]}</a>
        {resourceIds.map((id) => {
          const article = SEO_ARTICLES[id]
          return (
            <a
              key={id}
              href={appPath(SEO_ARTICLE_ROUTES[id])}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                onNavigate(id)
              }}
            >
              {article.title}
            </a>
          )
        })}
      </div>
    </section>
  )
}

function AboutPage({
  onOpenGuide,
  onOpenPuzzle,
  onOpenArticle,
  onOpenSolver,
}: {
  onOpenGuide: (puzzleId: PuzzleId) => void
  onOpenPuzzle: (puzzleId: PuzzleId) => void
  onOpenArticle: (tab: WorkspaceTab) => void
  onOpenSolver: () => void
}) {
  const { t, language } = useI18n()
  const featureKeys = ['scan', 'validate', 'solve', 'playback'] as const
  const audienceKeys = ['beginner', 'learner', 'player'] as const
  const articleIds: SeoArticleTab[] = ['how2x2', 'how4x4', 'cubeStats']
  return (
    <section className="about-page">
      <section className="about-hero panel">
        <div>
          <span className="about-kicker">{t('about.kicker')}</span>
          <h1>{t('about.heading')}</h1>
          <p>{t('about.description')}</p>
        </div>
        <button className="primary" onClick={onOpenSolver}>
          {t('about.openSolver')}
        </button>
      </section>

      <section className="about-section">
        <div className="about-section-heading">
          <h2>{t('about.features.heading')}</h2>
          <p>{t('about.features.description')}</p>
        </div>
        <div className="about-feature-grid">
          {featureKeys.map((key) => (
            <article key={key} className="about-feature panel">
              <span className={`about-feature-icon about-feature-${key}`} aria-hidden="true" />
              <h3>{t(`about.feature.${key}.title`)}</h3>
              <p>{t(`about.feature.${key}.body`)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section">
        <div className="about-section-heading">
          <h2>{t('about.puzzles.heading')}</h2>
          <p>{t('about.puzzles.description')}</p>
        </div>
        <div className="about-puzzle-grid">
          {GUIDE_PUZZLE_IDS.map((puzzleId) => (
            <article key={puzzleId} className="about-puzzle-card">
              <span className="about-puzzle-meta">{t(`about.puzzle.${puzzleId}.meta`)}</span>
              <h3>{t(`puzzle.${puzzleId}.name`)}</h3>
              <p>{t(`about.puzzle.${puzzleId}.body`)}</p>
              <ul>
                {ABOUT_PUZZLE_FACT_IDS.map((factId) => (
                  <li key={factId}>{t(`about.puzzle.${puzzleId}.${factId}`)}</li>
                ))}
              </ul>
              <div className="about-puzzle-actions">
                <button className="primary" onClick={() => onOpenPuzzle(puzzleId)}>
                  {t('about.puzzle.solverCta')}
                </button>
                <button onClick={() => onOpenGuide(puzzleId)}>{t('about.puzzle.guideCta')}</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="about-help-band panel">
        <div>
          <h2>{t('about.help.heading')}</h2>
          <p>{t('about.help.body')}</p>
        </div>
        <ol>
          <li>{t('about.help.step.1')}</li>
          <li>{t('about.help.step.2')}</li>
          <li>{t('about.help.step.3')}</li>
        </ol>
      </section>

      <section className="about-section">
        <div className="about-section-heading">
          <h2>{lessonCopy[language].resources}</h2>
          <p>Focused guides for common cube questions, with links back to the matching solver tools.</p>
        </div>
        <div className="seo-resource-grid">
          {articleIds.map((id) => {
            const article = SEO_ARTICLES[id]
            return (
              <a
                key={id}
                href={appPath(SEO_ARTICLE_ROUTES[id])}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  onOpenArticle(id)
                }}
              >
                <span>{article.kicker}</span>
                <strong>{article.title}</strong>
              </a>
            )
          })}
        </div>
      </section>

      <section className="about-section">
        <div className="about-section-heading">
          <h2>{t('about.audience.heading')}</h2>
          <p>{t('about.audience.description')}</p>
        </div>
        <div className="about-audience-grid">
          {audienceKeys.map((key) => (
            <article key={key} className="about-audience-item">
              <h3>{t(`about.audience.${key}.title`)}</h3>
              <p>{t(`about.audience.${key}.body`)}</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  )
}

function ProductPage({
  activeTab,
  challengeMode,
  challengePb,
  challengeRecords,
  challengeStartedAt,
  faceCounts,
  learningStage,
  learningSubTab,
  manualMoves,
  moves,
  practiceMessage,
  productHistory,
  replayIndex,
  replayMoves,
  solvedPercent,
  onChallengeStart,
  onFinishChallenge,
  onLearningStage,
  onLearningSubTab,
  onPracticeCase,
  onReplayStep,
}: {
  activeTab: WorkspaceTab
  challengeMode: ChallengeMode
  challengePb: number
  challengeRecords: string[]
  challengeStartedAt: number | null
  faceCounts: Record<Face, number>
  learningStage: LearningStage
  learningSubTab: LearningSubTab
  manualMoves: string[]
  moves: string[] | null
  practiceMessage: string | null
  productHistory: string[]
  replayIndex: number
  replayMoves: string[]
  solvedPercent: number
  onChallengeStart: (mode: ChallengeMode) => void
  onFinishChallenge: () => void
  onLearningStage: (stage: LearningStage) => void
  onLearningSubTab: (tab: LearningSubTab) => void
  onPracticeCase: (caseId: string) => void
  onReplayStep: (delta: number) => void
}) {
  if (activeTab === 'challenge') {
    return (
      <section className="product-page challenge-page">
        <div className="page-hero panel">
          <div>
            <h2>Challenge</h2>
            <p>Speed runs, no-hint practice, daily scrambles, and random drills.</p>
          </div>
          <div className="metric-ring">
            <strong>{challengePb}s</strong>
            <span>PB</span>
          </div>
        </div>
        <div className="challenge-grid">
          {CHALLENGE_MODES.map((mode) => (
            <button
              key={mode}
              className={`challenge-mode panel ${challengeMode === mode ? 'active' : ''}`}
              onClick={() => onChallengeStart(mode)}
            >
              <strong>{mode}</strong>
              <span>
                {mode === 'Speed'
                  ? 'Timed solve'
                  : mode === 'No Hint'
                    ? 'No formula hints'
                    : mode === 'Daily'
                      ? 'One shared daily scramble'
                      : 'Fresh random scramble'}
              </span>
            </button>
          ))}
        </div>
        <div className="dashboard-grid">
          <section className="panel">
            <h2>Leaderboard</h2>
            <ol className="leaderboard">
              <li>You - {challengePb}s</li>
              <li>Local best - {challengePb + 7}s</li>
              <li>Practice ghost - {challengePb + 13}s</li>
            </ol>
          </section>
          <section className="panel">
            <h2>Records</h2>
            <p>Challenge participation: {challengeStartedAt ? 'running' : 'ready'}</p>
            <p>Manual moves this session: {manualMoves.length}</p>
            <button onClick={onFinishChallenge} disabled={!challengeStartedAt}>
              Finish Challenge
            </button>
            {practiceMessage && <p>{practiceMessage}</p>}
            {challengeRecords.length > 0 && (
              <ul>
                {challengeRecords.map((record) => (
                  <li key={record}>{record}</li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </section>
    )
  }

  if (activeTab === 'replay') {
    return (
      <section className="product-page replay-page">
        <div className="page-hero panel">
          <div>
            <h2>Replay</h2>
            <p>Review solve history, compare with optimal, and locate hard steps.</p>
          </div>
          <strong>{moves?.length ?? 0} optimal moves</strong>
        </div>
        <div className="dashboard-grid">
          <section className="panel">
            <h2>Replay Operations</h2>
            <div className="compact-moves">
              {replayMoves.slice(0, 18).map((move, index) => (
                <span
                  key={`${move}-${index}`}
                  className={index === replayIndex ? 'current' : ''}
                >
                  {move}
                </span>
              ))}
            </div>
            <p>
              Current replay move: {replayMoves[replayIndex] ?? 'None'}.
              Compare with optimal: current path uses {moves?.length ?? manualMoves.length} moves.
            </p>
            <div className="replay-controls">
              <button onClick={() => onReplayStep(-1)} disabled={replayIndex === 0}>
                Previous
              </button>
              <button
                onClick={() => onReplayStep(1)}
                disabled={replayMoves.length === 0 || replayIndex >= replayMoves.length - 1}
              >
                Next
              </button>
            </div>
          </section>
          <section className="panel">
            <h2>Error Locator</h2>
            <p>Most likely friction: F2L transition and current highlighted face.</p>
            <p>Replay status: ready for step-by-step playback.</p>
          </section>
          <section className="panel">
            <h2>History</h2>
            {productHistory.length ? (
              <ul>
                {productHistory.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>No completed solves yet. Finish a solution to create replay history.</p>
            )}
          </section>
        </div>
      </section>
    )
  }

  return (
    <section className="product-page profile-page">
      <div className="page-hero panel">
        <div>
          <h2>Profile</h2>
          <p>Achievements, history, mastery, and training settings.</p>
        </div>
        <strong>{solvedPercent}% mastery</strong>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <h2>Achievements</h2>
          <div className="achievement-list">
            <span>First valid scan</span>
            <span>F2L learner</span>
            <span>Challenge starter</span>
          </div>
        </section>
        <section className="panel">
          <h2>Mastery</h2>
          {LEARNING_STAGES.map((stage, index) => (
            <p key={stage}>
              {stage}: {Math.min(95, solvedPercent + index * 9)}%
            </p>
          ))}
        </section>
        <section className="panel">
          <h2>Settings</h2>
          <p>Auto-play speed, notation hints, and theme controls are available in-session.</p>
          <p>Color counts: {FACES.map((face) => `${face}:${faceCounts[face]}`).join(' ')}</p>
        </section>
      </div>
      <section className="panel learning-panel">
        <h2>Learning System</h2>
        <div className="segmented-row">
          {LEARNING_STAGES.map((stage) => (
            <button
              key={stage}
              className={learningStage === stage ? 'active' : ''}
              onClick={() => onLearningStage(stage)}
            >
              {stage}
            </button>
          ))}
        </div>
        <div className="segmented-row">
          {LEARNING_SUBTABS.map((tab) => (
            <button
              key={tab}
              className={learningSubTab === tab ? 'active' : ''}
              onClick={() => onLearningSubTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <LearningContent
          learningStage={learningStage}
          learningSubTab={learningSubTab}
          onPracticeCase={onPracticeCase}
        />
      </section>
    </section>
  )
}

function LearningContent({
  learningStage,
  learningSubTab,
  onPracticeCase,
}: {
  learningStage: LearningStage
  learningSubTab: LearningSubTab
  onPracticeCase: (caseId: string) => void
}) {
  const cases = LEARNING_CASES.filter((item) => item.stage === learningStage)
  if (learningSubTab === 'Cases') {
    return (
      <div className="case-grid">
        {(cases.length ? cases : LEARNING_CASES).map((item) => (
          <article key={item.case_id} className="case-card">
            <div className="case-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{item.case_id}</strong>
              <span className="alias" style={{ color: 'var(--blue)', fontWeight: 600 }}>{item.alias}</span>
            </div>
            <p>{item.pattern}</p>
            <p>Difficulty {item.difficulty}/5</p>
            <div className="compact-moves">
              {item.moves.map((move) => (
                <span key={move}>{move}</span>
              ))}
            </div>
            <button onClick={() => onPracticeCase(item.case_id)}>Practice Case</button>
          </article>
        ))}
      </div>
    )
  }

  if (learningSubTab === 'Moves') {
    return (
      <div className="compact-moves learning-moves">
        {['U', 'D', 'L', 'R', 'F', 'B', "R'", 'F2'].map((move) => (
          <span key={move}>{move}</span>
        ))}
      </div>
    )
  }

  if (learningSubTab === 'Tips') {
    return (
      <ul>
        <li>Keep solved pieces stable while rotating the active layer.</li>
        <li>Watch color pairs before executing the algorithm.</li>
        <li>Practice cases separately before speed challenges.</li>
      </ul>
    )
  }

  return (
    <p>
      {learningStage} focuses on recognizing the current cube pattern, choosing a short
      algorithm, and confirming the result in 3D before moving forward.
    </p>
  )
}

function Solution({
  moves,
  stepIndex,
  setStepIndex,
  autoPlay,
  setAutoPlay,
  playSpeed,
  setPlaySpeed,
}: {
  moves: string[]
  stepIndex: number
  setStepIndex: (n: number) => void
  autoPlay: boolean
  setAutoPlay: (next: boolean | ((prev: boolean) => boolean)) => void
  playSpeed: PlaySpeed
  setPlaySpeed: (s: PlaySpeed) => void
}) {
  const { t } = useI18n()
  const moveList = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const list = moveList.current
    const current = list?.children[Math.min(stepIndex, moves.length - 1)] as HTMLElement | undefined
    if (list && current) list.scrollLeft = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2
  }, [stepIndex, moves.length])
  const completed = stepIndex >= moves.length
  const upcoming = !completed ? parseMove(moves[stepIndex]) : null
  const speeds: PlaySpeed[] = ['slow', 'normal', 'fast']
  return (
    <section className="solution">
      <h2>
        {t('solution.heading', {
          count: moves.length,
          movesLabel: moves.length === 1 ? t('solution.moveSingular') : t('solution.movePlural'),
        })}
      </h2>
      <div className="move-list" ref={moveList}>
        {moves.map((m, i) => {
          const cls =
            i < stepIndex
              ? 'move done'
              : i === stepIndex
                ? 'move current'
                : 'move'
          return (
            <button key={i} className={cls} aria-current={i === stepIndex ? 'step' : undefined}
              aria-label={t('solution.moveOf', { current: i + 1, total: moves.length }) + ' · ' + m}
              onClick={() => setStepIndex(i)}>
              <MoveCue move={m} compact />
            </button>
          )
        })}
      </div>
      <div className="step-controls">
        <button
          onClick={() => setStepIndex(Math.max(0, stepIndex - 1))}
          disabled={stepIndex === 0}
        >
          ← {t('solution.prev')}
        </button>
        <button
          className="play-toggle"
          onClick={() => setAutoPlay((p) => !p)}
          disabled={completed}
          aria-pressed={autoPlay}
        >
          {autoPlay ? `⏸ ${t('solution.pause')}` : `▶ ${t('solution.play')}`}
        </button>
        <span className="step-status">
          {completed ? (
            <>{t('solution.solved', { count: moves.length })}</>
          ) : (
            <>
              {t('solution.moveOf', { current: stepIndex + 1, total: moves.length })}
              {upcoming && <span className="step-detail"> <MoveCue move={moves[stepIndex]} detailed omitCode /></span>}
            </>
          )}
        </span>
        <button
          onClick={() => setStepIndex(Math.min(moves.length, stepIndex + 1))}
          disabled={stepIndex >= moves.length}
        >
          {t('solution.next')} →
        </button>
      </div>
      <div className="speed-controls">
        <span className="speed-label">{t('solution.speed')}</span>
        {speeds.map((s) => (
          <button
            key={s}
            className={`speed ${s === playSpeed ? 'active' : ''}`}
            onClick={() => setPlaySpeed(s)}
          >
            {t(`solution.speed.${s}`)}
          </button>
        ))}
      </div>
      <p className="step-hint">{t('solution.tip')}</p>
    </section>
  )
}

function Notation({ activePuzzleId }: { activePuzzleId: PuzzleId }) {
  const { t } = useI18n()
  const is120 = activePuzzleId === 'pyraminx' || activePuzzleId === 'skewb'
  const notationMoves =
    activePuzzleId === 'pyraminx'
      ? ['U', 'R', 'L', 'B', 'u', 'r', 'l', 'b']
      : activePuzzleId === 'skewb'
        ? ['U', 'R', 'L', 'B']
        : ['U', 'D', 'L', 'R', 'F', 'B']
  return (
    <details className="notation">
      <summary>{t('notation.summary', { puzzle: t(`puzzle.${activePuzzleId}.shortName`) })}</summary>
      <ul>
        <li>
          {notationMoves.map((move, index) => (
            <span key={move}>
              {index > 0 ? ', ' : ''}
              <code>{move}</code>
            </span>
          ))}{' '}
          - {t(`notation.${activePuzzleId}.faces`)}
        </li>
        <li>{t(is120 ? 'notation.clockwise120' : 'notation.clockwise')}</li>
        <li>
          <code>'</code> {t(is120 ? 'notation.counter120' : 'notation.counter').replace("' ", '')}
        </li>
        {!is120 && (
          <li>
            <code>2</code> {t('notation.double').replace('2 ', '')}
          </li>
        )}
      </ul>
    </details>
  )
}

export default App
