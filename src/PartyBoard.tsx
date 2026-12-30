import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookHeart, Box, Check, ChevronRight, Gamepad2, Hand,
  Lightbulb, Maximize2, Pause, Play, RotateCcw, Share2, Sparkles, Ticket, Undo2, UsersRound, X } from 'lucide-react'
import { clickSound } from './clickSound'
import { SOLVED_STATE } from './cube'
import { AssistControls } from './DirectGizmo'
import { directOperationHint } from './directTurn'
import { useI18n } from './i18n'
import { CubeStage } from './LessonBoard'
import { lessonCopy } from './lessonCopy'
import { MoveCue } from './MoveCue'
import { moveInfo } from './moveText'
import { parseMove } from './moves'
import { decodeRelay, nextMove, partyState, patterns, type Relay } from './party'
import { PartyInvite } from './PartyInvite'
import { partyLabels } from './partyLabels'
import { PartyFaces, PartyTarget } from './PartyTarget'
import { applyMoves } from './solver-core'
import { readPreference, rememberPreference, useNotation } from './themes'
import { Mascot, ThemeStrip } from './ThemeWorld'
import './PartyBoard.css'

type PartyProps = {
  game: Relay
  update: (next: Relay) => void
  reducedMotion: boolean
  sound: boolean
  paused?: boolean
}
type InviteMode = 'join' | 'invite' | 'pass'
const allMoves = ['U', 'R', 'F', "U'", "R'", "F'", 'U2', 'R2', 'F2']

export function PartyBoard({ game, update, reducedMotion, sound, paused }: PartyProps) {
  const { language, t } = useI18n()
  const ui = partyLabels[language]
  const copy = lessonCopy[language]
  const notation = useNotation()
  const { level, theme, players, moves } = game
  const target = patterns[level]
  const [album, setAlbum] = useState(() => patterns.map(p => !!readPreference('album:' + p.id, ['won'])))
  const [invite, setInvite] = useState<InviteMode | null>(null)
  const [invalidLink, setInvalidLink] = useState(() => {
    const hash = typeof window === 'undefined' ? '' : window.location.hash
    return hash.startsWith('#play=') && !decodeRelay(hash.slice(6))
  })
  const [hinted, setHinted] = useState(false)
  const [compare, setCompare] = useState(false)
  const [recipe, setRecipe] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const anchor = useRef<HTMLDivElement>(null)
  const coach = useRef<HTMLDivElement>(null)
  const steps = useRef<HTMLDivElement>(null)
  const [pinned, setPinned] = useState(false)
  const [camera, setCamera] = useState(0)
  const [busy, setBusy] = useState(false)

  const state = useMemo(() => partyState(game), [game])
  const next = useMemo(() => nextMove(game), [game])
  const team = players > 1
  const won = state === target.goal
  const stuck = !won && !next
  const showing = recipe !== null
  const goalReached = showing ? recipe === target.formula.length : won
  const preview = showing ? applyMoves(SOLVED_STATE, target.formula.slice(0, recipe)) : state
  const guide = showing ? target.formula[recipe] : hinted || level === 0 ? next : undefined
  const choices = level === 0 ? ['R', "R'"] : level === 1 ? allMoves.slice(0, 6) : allMoves
  const turnNumber = moves.length % players + 1
  const pool = target.moves.length
  const shareMode = team && moves.length && !won ? 'pass' : 'invite'
  const shareLabel = won ? ui.picture : shareMode === 'pass' ? ui.pass : ui.invite

  // A phone can be scrolled to a low button when the coach changes height.
  // Keep the next controls clear of the pinned cube without jumping on turns.
  const panel = [showing, compare, won, stuck, players, level, hinted, !!invite].join('/')
  const previousPanel = useRef(panel)
  useLayoutEffect(() => {
    if (previousPanel.current === panel) return
    previousPanel.current = panel
    if (invite || window.innerWidth > 800) return
    coach.current?.scrollIntoView?.({ block: 'nearest' })
  }, [panel, invite])

  useLayoutEffect(() => {
    const list = steps.current
    if (!list || recipe === null || list.scrollHeight <= list.clientHeight) return
    const current = list.children[Math.min(recipe, list.children.length - 1)]
    const delta = current.getBoundingClientRect().top - list.getBoundingClientRect().top
    if (delta < 0 || delta + current.clientHeight > list.clientHeight) list.scrollTop += delta
  }, [recipe, notation])

  // Wait for the last layer to settle before obscuring the cube for a hand-off.
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => setBusy(false), 500)
    return () => window.clearTimeout(timer)
  }, [busy])

  useEffect(() => {
    if (!anchor.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setPinned(entry.boundingClientRect.top < 0))
    observer.observe(anchor.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || paused || invite || recipe === null || goalReached) return
    const timer = window.setTimeout(() => {
      setRecipe(recipe + 1)
      setBusy(!reducedMotion)
      if (sound) clickSound(recipe + 1 === target.formula.length)
      if (recipe + 1 === target.formula.length) setPlaying(false)
    }, 1850)
    return () => window.clearTimeout(timer)
  }, [playing, paused, invite, recipe, goalReached, target, sound, reducedMotion])

  function replace(nextGame: Relay) {
    setPlaying(false)
    update(nextGame)
    setHinted(false)
    setInvite(null)
    setInvalidLink(false)
    setCompare(false)
    setRecipe(null)
    setBusy(false)
    setCamera(v => v + 1)
  }

  function chooseLevel(index: number, count = players) {
    replace({ level: index, players: Math.min(index + 1, count), theme, moves: [] })
  }

  function changePlayers(count: number) {
    if (count === players) return
    if (level + 1 < count || won) chooseLevel(Math.max(level, count - 1), count)
    else replace({ ...game, players: count })
  }

  function turn(move: string) {
    if (busy || paused || invite || !next || showing || compare) return
    if (!choices.includes(move)) {
      setHinted(true)
      setCamera(v => v + 1)
      return
    }
    const played = { ...game, moves: [...moves, move] }
    const complete = partyState(played) === target.goal
    if (sound) clickSound(complete)
    setHinted(false)
    setInvalidLink(false)
    setBusy(!reducedMotion)
    update(played)
    if (complete) {
      rememberPreference('album:' + target.id, 'won')
      setAlbum(list => list.map((cleared, i) => cleared || i === level))
    } else if (team && nextMove(played)) {
      setInvite('pass')
    }
  }

  function undo() {
    if (busy || invite === 'pass') return
    setInvite(null)
    update({ ...game, moves: moves.slice(0, -1) })
    setBusy(!reducedMotion)
    setHinted(false)
    if (sound) clickSound(false)
  }

  function showRecipe(step: number | null) {
    if (sound && step !== null && showing) clickSound(step === target.formula.length)
    setPlaying(false)
    setRecipe(step)
    setBusy(!reducedMotion && step !== null && showing)
    if (!showing || step === null) setCamera(v => v + 1)
    setCompare(false)
  }

  function stepUnit(n: number) {
    if (language === 'ru') {
      const mod10 = n % 10
      const mod100 = n % 100
      if (mod10 === 1 && mod100 !== 11) return 'ход'
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'хода'
      return ui.steps
    }
    if (n === 1) {
      if ('stepSingular' in ui && ui.stepSingular) return ui.stepSingular
      if (language === 'en') return 'move'
      if (language === 'fr') return 'coup'
    }
    return ui.steps
  }
  const realButton = <button className="party-real" onClick={() => showRecipe(0)}><Box />{ui.recipe}<ChevronRight /></button>
  const inviteButton = <button onClick={() => setInvite(shareMode)}><Share2 />{shareLabel}</button>
  const title = goalReached ? team && !showing ? ui.teamWin : ui.done : ui.levels[level]
  return (
    <>
      <section className="play-space party-space" data-pinned={pinned} aria-label={ui.nav}>
        <div ref={anchor} className="party-anchor" aria-hidden="true" />
        <div className="party-scene">
          <CubeStage state={preview} reducedMotion={reducedMotion} resetKey={camera}
            swipeTurns celebrate={goalReached} guidanceMove={compare ? undefined : guide ?? undefined}
            onMove={showing || compare || !next || paused || invite ? undefined : turn}
            toolLabel={showing || compare || !next ? undefined :
              <span><Hand />{directOperationHint(language)}</span>}
            viewAction={<button aria-label={shareLabel} title={shareLabel} onClick={() => setInvite(shareMode)}><Share2 /></button>} />
          <ThemeStrip select={choice => {
            rememberPreference('party-skin', choice)
            update({ ...game, theme: choice })
          }} />
        </div>

        <div className="coach-wrap party-coach" ref={coach}>
          <div className="coach-sheet">
            <Mascot mood={goalReached ? 'win' : stuck && !showing ? 'oops' : hinted || showing ? 'hint' : 'idle'} />
            <div className="lesson-badge"><Sparkles />{copy.level} {level + 1} / {patterns.length}</div>
            {invalidLink && <button role="alert" className="party-invalid" onClick={() => setInvite('join')}>{ui.bad} {ui.join}</button>}
            {showing ? (
              <div className="party-recipe">
                <h2>{ui.recipe}</h2>
                <p>{ui.start}</p>
                <div className="party-steps" data-count={target.formula.length} ref={steps} aria-label={ui.steps}>
                  {target.formula.map((m, i) => <button key={i} className={i < recipe ? 'past' : ''}
                    aria-current={i === recipe ? 'step' : undefined} disabled={busy} onClick={() => showRecipe(i)}>
                    <MoveCue move={m} compact />
                  </button>)}
                </div>
                <div className="recipe-cue" aria-live="polite">
                  {guide ? <>{recipe + 1}/{target.formula.length} <MoveCue move={guide} detailed /></> : <><Check />{ui.done}</>}
                </div>
                <div className="action-pair recipe-actions">
                  <button className="tile-button" disabled={!recipe || busy} onClick={() => showRecipe(recipe - 1)}>
                    <ArrowLeft />{t('solution.prev')}</button>
                  {!goalReached && <button className="tile-button" aria-pressed={playing}
                    aria-label={playing ? t('solution.pause') : t('solution.play')}
                    onClick={() => setPlaying(v => !v)}>{playing ? <Pause /> : <Play />}</button>}
                  <button className="tile-button emerald" disabled={busy} onClick={() => showRecipe(goalReached ? 0 : recipe + 1)}>
                    {goalReached ? copy.retry : t('solution.next')}<ArrowRight /></button>
                </div>
                <button className="text-button" onClick={() => showRecipe(null)}><X />{t('utility.close')}</button>
              </div>
            ) : compare ? (
              <div className="party-compare">
                <h2>{ui.compare}</h2>
                <div>
                  <figure><PartyFaces state={state} /><figcaption>{ui.current}</figcaption></figure>
                  <figure><PartyFaces state={target.goal} /><figcaption>{ui.target}</figcaption></figure>
                </div>
                <button className="tile-button emerald" onClick={() => setCompare(false)}>{ui.ready}<ArrowRight /></button>
                {realButton}
              </div>
            ) : (
              <>
                <div className="party-modes">
                  <button aria-pressed={!team} onClick={() => changePlayers(1)}><Gamepad2 />{ui.solo}</button>
                  <button aria-pressed={team} onClick={() => changePlayers(team ? players : 2)}><UsersRound />{ui.relay}</button>
                  <button title={ui.join} onClick={() => setInvite('join')}><Ticket />{ui.lobby}</button>
                </div>
                {team && <div className="party-team">
                  <strong>{won ? ui.same : ui.player + ' ' + turnNumber}</strong>
                  {[2, 3, 4].map(n => <button key={n} aria-pressed={players === n} onClick={() => changePlayers(n)}>{n} {ui.people}</button>)}
                </div>}
                <div className="party-goal">
                  <div aria-live="polite">
                    <h2>{title}</h2>
                    {!won && <p>{team ? ui.coop : ui.intro}</p>}
                    {won ? <button className="party-won" onClick={() => setInvite('invite')}><Share2 />{ui.picture}</button> :
                      <div className="party-budget">
                        {ui.left} {pool - moves.length} {stepUnit(pool - moves.length)}
                        {target.moves.map((_, i) => <i key={i} data-used={i < moves.length} />)}
                      </div>}
                  </div>
                  <button className="party-goal-thumb" disabled={busy || invite === 'pass'} onClick={() => setCompare(true)} aria-label={ui.compare} title={ui.compare}>
                    <PartyTarget state={target.goal} />
                    <span><Maximize2 />{ui.target}</span>
                  </button>
                </div>
                {won ? (
                  <div className="party-success">
                    <button className="tile-button emerald" onClick={() => {
                      chooseLevel(level + 1 === patterns.length ? players - 1 : level + 1)
                      anchor.current?.parentElement?.scrollIntoView?.({ block: 'start' })
                    }}>
                      {level + 1 === patterns.length ? ui.again : ui.next}<ArrowRight />
                    </button>
                    <button className="text-button" onClick={() => chooseLevel(level)}><RotateCcw />{copy.retry}</button>
                  </div>
                ) : stuck ? (
                  <div className="party-stuck">
                    <p role="alert">{ui.stuck}</p>
                    <button className="tile-button emerald" onClick={undo}><Undo2 />{ui.undo}</button>
                  </div>
                ) : (
                  <>
                    <div className="direct-tip-pill">
                      <Hand size={15} aria-hidden="true" />
                      <span>{directOperationHint(language)}</span>
                    </div>
                    <AssistControls>
                      <div className="party-pad" data-small={!level}>
                        {choices.map(m => {
                          const description = moveInfo(parseMove(m)!, language).description
                          return <button key={m} className={'tile-button' + (guide === m ? ' emerald' : '')}
                            title={description} disabled={busy} onClick={() => turn(m)}
                            aria-label={notation === 'pro' ? m : description + (notation === 'dual' ? ' · ' + m : '')}>
                            <MoveCue move={m} />
                          </button>
                        })}
                      </div>
                    </AssistControls>
                    <div className="party-help">
                      <button aria-pressed={hinted} onClick={() => {
                        setHinted(!hinted)
                        if (!hinted) setCamera(v => v + 1)
                      }}><Lightbulb />{copy.hint}</button>
                      <button disabled={!moves.length || busy || invite === 'pass'} onClick={undo}><Undo2 />{ui.undo}</button>
                      {team && inviteButton}
                    </div>
                    {hinted && <div className="party-hint" role="status"><MoveCue move={next!} detailed /></div>}
                  </>
                )}
                {realButton}
              </>
            )}
          </div>
        </div>
      </section>

      <section className="party-album" aria-label={ui.album}>
        <div className="path-heading"><h2><BookHeart />{ui.album}</h2>
          <span><Sparkles />{album.filter(Boolean).length} / {patterns.length}</span></div>
        <ol>{patterns.map((item, i) => (
          <li key={item.id}>
            <button aria-current={i === level ? 'step' : undefined} onClick={() => {
              chooseLevel(i)
              anchor.current?.parentElement?.scrollIntoView?.({ block: 'start' })
            }}>
              <PartyTarget state={item.goal} />
              <strong>{ui.levels[i]}</strong><small>{i + 1} {stepUnit(i + 1)}</small>
              {album[i] && <Check aria-label={ui.done} />}
            </button>
          </li>
        ))}</ol>
      </section>
      {invite && (!busy || invite !== 'pass') &&
        <PartyInvite game={game} mode={invite} close={() => setInvite(null)} join={replace} />}
    </>
  )
}
