import { appPath } from './appPath'
import { useState } from 'react'
import { ArrowRight, BookHeart, Check, ChevronRight, CirclePlay, Gift, Plus, RotateCcw,
  Sparkles, Star, Trophy, UsersRound } from 'lucide-react'
import { useI18n } from './i18n'
import { journeyCopy, journey, journeyPath, readStamps, type TeamPage } from './journey'
import { deskCopy } from './deskCopy'
import { lessonCopy } from './lessonCopy'
import { lessons } from './lessons'
import { SOLVED_STATE } from './cube'
import { applyMoves } from './solver-core'
import { PlayCube } from './PlayCube'
import { StickerIcon } from './StickerArt'
import { CubeThemeContext } from './themes'
import type { PuzzleId } from './puzzles/types'

export function PuzzleIcon({ id }: { id: PuzzleId }) {
  if (id === 'pyraminx') return (
    <svg viewBox="0 0 100 100" aria-hidden="true" stroke="#17374a" strokeWidth="3.5" strokeLinejoin="round">
      <path fill="#ffce41" d="M51 6 6 81 66 94Z" />
      <path fill="#ff6751" d="M51 6 94 70 66 94Z" />
      <path fill="none" d="M36 31 56 35 65 27M21 56 61 65 80 49M21 56 26 85 56 35 85 78 80 49M36 31 46 90 61 65 75 86 65 27" />
    </svg>
  )
  const n = Number(id[0])
  return (
    <svg viewBox="-3 -3 106 110" aria-hidden="true" stroke="#17374a" strokeWidth="3.2" strokeLinejoin="round">
      {['matrix(1 .45 -1 .45 50 4)', 'matrix(1 .45 0 1.12 5 24.25)', 'matrix(1 -.45 0 1.12 50 44.5)'].map((transform, i) =>
        <g key={transform} transform={transform}>
          <rect width="45" height="45" rx="2" fill={['#ffdb49','#28d993','#ff6554'][i]} />
          {id === 'skewb' ? <path d="M22.5 0 45 22.5 22.5 45 0 22.5Z" fill="none" /> :
            Array.from({ length: n - 1 }, (_, index) => {
              const v = (index + 1) * 45 / n
              return <path key={v} d={`M${v} 0v45 M0 ${v}h45`} strokeWidth={n >= 4 ? 2.1 : 3} />
            })}
        </g>)}
    </svg>
  )
}

export function GameTabs({ active, go }: { active: TeamPage; go: (p: TeamPage) => void }) {
  const { language } = useI18n()
  const ui = journeyCopy[language]
  return (
    <nav className="game-tabs" aria-label={ui.games}>
      {(['party','blind','lantern'] as const).map((page, i) => (
        <a key={page} href={appPath('/?mode=' + page)} aria-current={active === page ? 'page' : undefined}
          onClick={e => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            e.preventDefault()
            if (page !== active) go(page)
          }}>
          {page === 'blind' ? <Gift /> : page === 'party' ? <UsersRound /> :
            <StickerIcon theme="lunar" face="R" />}
          {ui.modes[i]}
        </a>
      ))}
    </nav>
  )
}

export type PickPuzzle = (id: PuzzleId, play: boolean) => void
export function PuzzleStrip({ id, play, choose, earned }: {
  id: PuzzleId; play: boolean; choose: PickPuzzle; earned?: PuzzleId[]
}) {
  const { language } = useI18n()
  const ui = journeyCopy[language]
  return (
    <nav className="puzzle-switch" aria-label={play ? ui.family : ui.menu}>
      {journey.map((p, i) => <a key={p} href={appPath(journeyPath(p, play))}
        aria-current={id === p ? 'page' : undefined}
        title={ui.puzzles[i] + ' · ' + ui.trailTips[i]}
        onClick={e => {
          if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
          e.preventDefault()
          if (id !== p) choose(p, play)
        }}>
        <PuzzleIcon id={p} />{ui.puzzles[i]}{earned?.includes(p) && <Check />}
      </a>)}
      <a href={appPath(journeyPath(id, !play))} className="switch-intent"
        onClick={e => {
          if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
          e.preventDefault()
          choose(id, !play)
        }}>{play ? ui.open : ui.try}<ChevronRight /></a>
    </nav>
  )
}

export function Explore({ go, choose }: {
  go: (target: TeamPage | 'daily') => void; choose: PickPuzzle
}) {
  const { language } = useI18n()
  const ui = journeyCopy[language]
  const [stamps] = useState(readStamps)
  const desk = deskCopy[language]
  const pick = (id: PuzzleId, play: boolean) => (event: React.MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    choose(id, play)
  }
  return (
    <section className="explore">
      <div className="path-heading">
        <h2><BookHeart />{desk.collection}</h2>
        <span title={ui.progress}><Star fill="currentColor" />{stamps.length} / {journey.length}</span>
      </div>
      <div className="puzzle-map">
        {journey.map((p, i) => {
          const name = language === 'zh' ? ui.puzzles[i] + ' ' +
            (p === 'pyraminx' ? 'Pyraminx' : p === 'skewb' ? 'Skewb' : p[0] + '×' + p[0]) : ui.puzzles[i]
          return <article key={p}>
            <a className="puzzle-image" href={appPath(journeyPath(p, true))} onClick={pick(p, true)} aria-label={ui.try + ' · ' + name}>
              <PuzzleIcon id={p} />
              {stamps.includes(p) && <Check aria-label={ui.solved} />}
            </a>
            <div>
              <h3>{name}</h3>
              <p>{desk.types[i]}</p>
              <div className="puzzle-links">
                <a href={appPath(journeyPath(p, false))} onClick={pick(p, false)} aria-label={name + ' · ' + ui.open}>{ui.open}<ArrowRight /></a>
                <a href={appPath(journeyPath(p, true))} onClick={pick(p, true)} aria-label={name + ' · ' + ui.try}>{ui.try}</a>
              </div>
            </div>
          </article>
        })}
      </div>
      <h2 className="other-play">{desk.other}</h2>
      <div className="play-links">
        {(['daily','party','blind','lantern'] as const).map((page, i) => (
          <a key={page} href={appPath('/?mode=' + page)} data-kind={page} onClick={e => {
            if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
            e.preventDefault()
            go(page)
          }}>
            {page === 'daily' ? <Trophy /> : <StickerIcon theme={i === 1 ? 'plush' : i === 2 ? 'cosmos' : 'lunar'}
              face={i === 1 ? 'U' : 'R'} />}
            <span>{i === 0 ? lessonCopy[language].daily : ui.modes[i - 1]}</span><ChevronRight />
          </a>
        ))}
      </div>
    </section>
  )
}

// Each diagram shows a real, legal move. No set of demo moves earns a star.
function Example({ index, reducedMotion, onTry }: {
  index: number; reducedMotion: boolean; onTry: () => void
}) {
  const { language } = useI18n()
  const ui = journeyCopy[language]
  const [step, setStep] = useState(0)
  const route = lessons[index === 2 ? 5 : index]
  const state = applyMoves(SOLVED_STATE, [...route.setup, ...route.moves.slice(0, step)])
  const done = step === route.moves.length
  return (
    <article className="learn-example">
      <div className="example-visual">
        <div inert aria-hidden="true">
          <PlayCube diagram state={state} resetKey={0} reducedMotion={reducedMotion}
            theme="classic" guidanceMove={route.moves[step]}
            targetStickers={index === 0 ? done ? [1,3,4,5,7] : [23] : undefined} />
        </div>
        <button onClick={() => setStep(done ? 0 : step + 1)}>
          {done ? <RotateCcw /> : <CirclePlay />}{done ? index === 2 ? ui.retry : ui.undo : ui.play}
          {index === 2 && !done && <span>{step + 1} / {route.moves.length}</span>}
        </button>
      </div>
      <div className="example-text">
        <strong><b>0{index + 1}</b>{ui.paths[index]}</strong>
        <h3>{ui.exampleTitles[index]}</h3>
        <p>{ui.notes[index]}</p>
        <details><summary>{ui.hints[index]}<Plus /></summary><p>{ui.answers[index]}</p></details>
        <button onClick={onTry}>{ui.ctas[index]}<ArrowRight /></button>
      </div>
    </article>
  )
}

export function Walkthrough({ onTry, reducedMotion }: { onTry: (index: number | 'course') => void; reducedMotion: boolean }) {
  const { language } = useI18n()
  const ui = journeyCopy[language]
  return (
    <section className="walkthrough" id="examples">
      <h2><Sparkles />{ui.examples}</h2>
      <CubeThemeContext value="classic">
        {[0, 1, 2].map(index => <Example key={index} index={index} reducedMotion={reducedMotion}
          onTry={() => onTry(index === 2 ? 'course' : index)} />)}
      </CubeThemeContext>
    </section>
  )
}
