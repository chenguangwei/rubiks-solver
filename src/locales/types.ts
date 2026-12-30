import type { Face } from '../cube'
import type { PuzzleId } from '../puzzles/types'

export type SeoCopy = {
  htmlLang: string
  ogLocale: string
  title: string
  description: string
  keywords: string
}

export type LandingSeo = {
  title: string
  description: string
  solver: string
  solverHeading?: string
  solveDescription: string
  guide: string
  guideDescription: string
}

export type FaqHeadings = {
  home: string
  guide: string // uses {puzzle}
  course: string
  game: string
  puzzle: string // uses {puzzle}
}

export type MoveTextCopy = {
  faces: Record<Face, string>
  directions: {
    up: string
    down: string
    left: string
    right: string
    cw: string
    ccw: string
  }
  half: string
  rear: string
  note: string
  join: string
}

export type PuzzleCueLabels = {
  corners: [string, string, string, string]
  tips: [string, string, string, string]
  axes: [string, string, string, string]
  wide: string
}

export type DeskCopy = {
  solver: string
  scan: string
  net: string
  solve: string
  manual: string
  mix: string
  ready: string
  editing: string
  flat: string
  solid: string
  flatHint: string
  picker: string
  balance: string
  centers: string
  invalid: string
  example: string
  choose: string
  importing: string
  importHint: string
  unreadable: string
  mismatch: string
  invalidNet: string
  review: string
  back: string
  seeSteps: string
  route: string
  start: string
  learn: string
  collection: string
  other: string
  guide: string
  puzzleNames: [string, string, string, string, string, string]
  types: [string, string, string, string, string, string]
}

export type LessonCopy = {
  learn: string
  daily: string
  path: string
  level: string
  earned: string
  drag: string
  tap: string
  view: string
  retry: string
  next: string
  done: string
  won: string
  end: string
  demo: string
  demoing: string
  undo: string
  hint: string
  up: string
  down: string
  left: string
  right: string
  clockwise: string
  reverse: string
  real: string
  ready: string
  align: string
  wrongWay: string
  wrongFace: string
  dailyText: string
  sound: string
  quick: string
  paint: string
  import: string
  solved: string
  resources: string
  titles: [string, string, string, string, string, string]
  prompts: [string, string, string, string, string, string]
  rewards: [string, string, string, string, string, string]
}

export type StageCopy = {
  title: string
  goal: string
  tip: string
  question: string
  choices: [string, string, string]
  answer: number
  why: string
}

export type CourseLabels = {
  sync: string
  example: string
  group: string
  follow: string
  nav: string
  intro: string
  start: string
  introText: string
  fromSolved: string
  already: string
  hold: string
  take: string
  use: string
  shuffle: string
  skip: string
  matched: string
  compare: string
  compareText: string
  fix: string
  edit: string
  editText: string
  invalid: string
  restart: string
  retryStage: string
  saveWarning: string
  next: string
  progress: string
  guided: string
  solo: string
  soloStart: string
  soloText: string
  solved: string
  final: string
  won: string
  demoStep: string
  demoGroup: string
  demoStop: string
  preview: string
  moveDone: string
  step: string
  half: string
  why: string
  trick: string
  quiz: string
  good: string
  retry: string
  check: string
  wrong: string
  replay: string
  kinds: {
    petal: string
    cross: string
    freeCorner: string
    corner: string
    freeMiddle: string
    middle: string
    orientEdges: string
    alignEdges: string
    placeCorners: string
    twistCorners: string
    align: string
  }
}

export type JourneyCopy = {
  learn: string
  course: string
  party: string
  solve: string
  guide: string
  puzzles: [string, string, string, string, string, string]
  modes: [string, string, string]
  games: string
  family: string
  trail: string
  try: string
  open: string
  solved: string
  all: string
  next: string
  retry: string
  start: string
  back: string
  lesson: string
  swipe: string
  action: string
  gesture: string
  goal: string
  practice: string
  trailIntro: string
  show: string
  last: string
  yourTurn: string
  wrong: string
  setup: string
  trailTips: [string, string, string, string, string, string]
  menu: string
  progress: string
  newGame: string
  more: string
  finish: string
  paths: [string, string, string]
  examples: string
  exampleTitles: [string, string, string]
  notes: [string, string, string]
  hints: [string, string, string]
  answers: [string, string, string]
  ctas: [string, string, string]
  play: string
  undo: string
  mode: string
  partyLine: string
  sample: string
  meta: [string, string, string, string, string, string, string]
  teamText: [string, string, string]
  shareNote: string
}

export type PartyLabels = {
  nav: string
  skin: string
  style: string
  styles: [string, string, string]
  skins: [string, string, string, string, string]
  pat: string
  levels: [string, string, string, string, string, string]
  album: string
  target: string
  compare: string
  current: string
  recipe: string
  coop: string
  intro: string
  start: string
  solo: string
  relay: string
  player: string
  invite: string
  pass: string
  join: string
  rules: string
  hand: string
  code: string
  enter: string
  bad: string
  copied: string
  copy: string
  link: string
  save: string
  saved: string
  local: string
  picture: string
  done: string
  teamWin: string
  left: string
  steps: string
  stepSingular?: string
  stuck: string
  first: string
  found: string
  swipe: string
  rotate: string
  same: string
  next: string
  again: string
  undo: string
  lobby: string
  change: string
  ready: string
  how: string
  people: string
  learn: string
  together: string
  real: string
}

export type BlindLabels = {
  title: string
  target: string
  live: string
  pick: string
  turn: string
  start: string
  swap: string
  hand: string
  pass: string
  take: string
  assist: string
  miss: string
  hit: string
  lead: string
  open: string
  result: string
  replay: string
  credit: string
  stickers: [string, string, string, string, string, string]
  code: string
  join: string
  joinHelp: string
  accept: string
  link: string
  exit: string
  error: string
  local: string
  copy: string
  names: [string, string, string]
}

export type LanternCopy = {
  title: string
  goal: string
  hint: string
  color: string
  colors: [string, string, string, string, string]
  lit: string
  lamps: string
  team: string
  exit: string
  restart: string
  reset: string
  final: string
  view: string
  save: string
  failed: string
  share: string
  join: string
  code: string
  invalid: string
  how: string
  local: string
  snapshot: string
}

export type SocialCopy = {
  heading: string
  story: string
  square: string
  save: string
  send: string
  native: string
  caption: string
  downloaded: string
  error: string
  failed: string
  loading: string
  local: string
  choose: string
  upload: string
  help: string
  cube: string
  invite: string
  finish: string
  challenge: string
  trail: string
  puzzle: string
}

export type PuzzleGuideCopy = {
  title: string
  start: string
  ready: string
  reset: string
  hold: string
  setup: string
  entry: {
    mini: string
    cube: string
    big: string
    shape: string
  }
  solve: string
  follow: string
}

export type PseoVisualKind =
  | 'scan'
  | 'validate'
  | 'playback'
  | 'corners-2x2'
  | 'wide-4x4'
  | 'big-5x5'
  | 'pyraminx-tips'
  | 'skewb-axis'
  | 'seven-stages'
  | 'coop-relay'
  | 'daily-streak'
  | 'memory-trail'

export type PseoScene = 'sky' | 'ocean' | 'cosmos' | 'lunar' | 'plush'

export type PseoStep = {
  tag: string
  title: string
  body: string
  points: readonly [string, string, string]
  visual: PseoVisualKind
  scene: PseoScene
}

export type PseoPageKey =
  | PuzzleId
  | 'learn'
  | 'course'
  | 'guide'
  | 'daily'
  | 'trail'
  | 'party'
  | 'blind'
  | 'lantern'

export type PseoCta = {
  title: string
  subtitle: string
  href: string
  puzzle?: PuzzleId
}

export type PseoPageContent = {
  summaryLabel: string
  summary: string
  cta: PseoCta
  sectionHeading: string
  steps: readonly [PseoStep, PseoStep, PseoStep]
}

export type PuzzleCategoryCard = {
  id: PuzzleId
  title: string
  badge: string
  spec: string
  body: string
  solverLabel: string
  guideLabel: string
  solverHref: string
  guideHref: string
  scene: PseoScene
}

export type PseoLocalePack = {
  categoryHeading: {
    heading: string
    lead: string
  }
  categories: readonly PuzzleCategoryCard[]
  pages: Partial<Record<PseoPageKey, PseoPageContent>>
}

export type LocaleSeoPack = {
  main: SeoCopy
  about: SeoCopy
  puzzles: {
    '222': SeoCopy
    '444': SeoCopy
    '555': SeoCopy
    pyraminx: SeoCopy
    skewb: SeoCopy
  }
  landing: LandingSeo
  faqHeadings: FaqHeadings
}

export type LocalePack = {
  messages: Record<string, string>
  directHint: string
  assistToggle: string
  moveText: MoveTextCopy
  puzzleCue: PuzzleCueLabels
  deskCopy: DeskCopy
  lessonCopy: LessonCopy
  courseCopy: [StageCopy, StageCopy, StageCopy, StageCopy, StageCopy, StageCopy, StageCopy]
  courseLabels: CourseLabels
  coursePatterns: [
    [string, string, string],
    [string, string, string],
    [string, string, string],
    [string, string, string],
    [string, string, string],
    [string, string, string],
    [string, string, string],
  ]
  journeyCopy: JourneyCopy
  partyLabels: PartyLabels
  blindLabels: BlindLabels
  lanternCopy: LanternCopy
  socialCopy: SocialCopy
  puzzleGuideCopy: PuzzleGuideCopy
  homeQuestionHeading: string
  homeQuestions: { name: string; text: string }[]
  seo: LocaleSeoPack
  pseo: PseoLocalePack
}

export type LocaleUpgradePack = {
  missingMessages: Record<string, string>
  faqHeadings: FaqHeadings
  pseo: PseoLocalePack
}
