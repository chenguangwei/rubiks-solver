import { useEffect, useRef, useState, type RefObject } from 'react'
import type { Face } from './cube'
import { ArrowLeft, Check, Copy, Download, Hand, Lightbulb, Link, Maximize2,
  RotateCcw, Share2, Ticket, Undo2, UsersRound, X } from 'lucide-react'
import { clickSound } from './clickSound'
import { AssistControls } from './DirectGizmo'
import { directOperationHint } from './directTurn'
import { useI18n } from './i18n'
import { CubeStage } from './LessonBoard'
import { lessonCopy } from './lessonCopy'
import { MoveCue } from './MoveCue'
import { PartyTarget } from './PartyTarget'
import { partyLabels } from './partyLabels'
import { SocialButton } from './SocialShare'
import { applyMoves } from './solver-core'
import { LanternArt } from './LanternArt'
import { downloadFestival, festivalCode, festivalLink, lampColors, lampCount, lampState,
  newFestival, playerFor, playTurn, readFestival, rounds, saveFestival, storedFestival, type Festival } from './lantern'
import { lanternCopy } from './lanternCopy'
import { useStageView } from './useStageView'
import './LanternGame.css'

type Props = { reducedMotion: boolean; sound: boolean; paused?: boolean; onExit: () => void }
type Panel = 'join' | 'share' | 'preview' | 'restart'

function TeamSize({ count, change }: { count: number; change: (n: number) => void }) {
  const { language } = useI18n()
  const copy = lanternCopy[language]
  return (
    <label className="festival-team">
      <UsersRound size={18} />
      <select aria-label={copy.team} value={count} onChange={event => change(Number(event.target.value))}>
        {Array.from({ length: lampCount - 1 }, (_, i) =>
          <option key={i} value={i + 2}>{i + 2} {partyLabels[language].people}</option>)}
      </select>
    </label>
  )
}

function ArtDownload({ root }: { root: RefObject<HTMLElement | null> }) {
  const { language } = useI18n()
  const copy = lanternCopy[language]
  const [status, setStatus] = useState<'ready' | 'saving' | 'saved' | 'failed'>('ready')
  async function save() {
    const svg = root.current?.querySelector<SVGSVGElement>('svg.festival-art')
    if (!svg) return
    setStatus('saving')
    try {
      await downloadFestival(svg)
      setStatus('saved')
    } catch {
      setStatus('failed')
    }
  }
  return (
    <button className="tile-button" disabled={status === 'saving'} onClick={save} aria-live="polite">
      <Download />{status === 'saved' ? partyLabels[language].saved : status === 'failed' ? copy.failed : copy.save}
    </button>
  )
}

function FestivalDialog({ panel, game, replace, close, invalid }: {
  panel: Panel; game: Festival; replace: (next: Festival) => void; close: () => void; invalid: boolean
}) {
  const { language, t } = useI18n()
  const copy = lanternCopy[language]
  const party = partyLabels[language]
  const dialog = useRef<HTMLDialogElement>(null)
  const [entry, setEntry] = useState('')
  const [bad, setBad] = useState(invalid)
  const [count, setCount] = useState(game.players)
  const [status, setStatus] = useState('')
  const [manual, setManual] = useState('')
  const code = festivalCode(game)
  const link = festivalLink(game)
  const received = readFestival(entry)
  const title = panel === 'preview' ? copy.view : copy[panel]
  const local = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(location.hostname)

  useEffect(() => {
    const node = dialog.current!
    if (node.showModal) node.showModal()
    else node.setAttribute('open', '')
    node.querySelector('input')?.focus()
    return () => node.close?.()
  }, [])

  async function send(kind: 'link' | 'code') {
    const text = kind === 'link' ? link : code
    setManual('')
    try {
      await navigator.clipboard.writeText(text)
      setStatus(kind)
    } catch {
      setManual(text)
      setStatus('')
    }
  }

  return (
    <dialog ref={dialog} className="festival-dialog" aria-label={title} data-panel={panel}
      onKeyDown={e => e.stopPropagation()} onCancel={e => { if (e.target === e.currentTarget) close() }}
      onClick={e => { if (e.target === e.currentTarget) close() }}>
      <div>
        <header><h2>{title}</h2><button onClick={close} aria-label={t('utility.close')}><X /></button></header>
        {panel === 'join' ? (
          <form onSubmit={e => {
            e.preventDefault()
            if (received) replace(received)
            else setBad(true)
          }}>
            <input aria-label={copy.code} placeholder={copy.code} value={entry} spellCheck={false}
              autoCapitalize="characters" autoComplete="off" maxLength={256}
              onChange={e => { setEntry(e.target.value); setBad(false) }} />
            {received && <LanternArt game={received} label={copy.view} />}
            {bad && <p role="alert">{copy.invalid}</p>}
            <button className="tile-button emerald" type="submit">{party.enter}</button>
          </form>
        ) : panel === 'restart' ? (
          <>
            <TeamSize count={count} change={setCount} />
            <p>{copy.reset}</p>
            <button className="tile-button emerald" onClick={() => replace(newFestival(count))}>{copy.restart}</button>
          </>
        ) : (
          <>
            <LanternArt game={game} label={copy.view} />
            {panel === 'preview' && (
              <div className="festival-credit">
                {Array.from({ length: game.players }, (_, player) => (
                  <span key={player}>
                    {party.player} {player + 1}
                    {game.lights.map((color, i) => i % game.players === player &&
                      <i key={i} style={{ background: lampColors[color] }} />)}
                  </span>
                ))}
              </div>
            )}
            <button className="festival-code" onClick={() => send('code')}>
              <code>{code}</code><Copy size={19} />{status === 'code' ? party.copied : copy.code}
            </button>
            <div className="action-pair">
              <button className="tile-button emerald" onClick={() => send('link')}><Link />{status === 'link' ? party.copied : party.link}</button>
              <ArtDownload root={dialog} />
            </div>
            <div className="festival-social">
              <SocialButton kind="lantern" title={copy.title} url={link} code={code} finished={game.lights.length === lampCount}
                artwork={() => dialog.current?.querySelector<SVGSVGElement>('svg.festival-art') ?? null} />
            </div>
            {manual && <input readOnly aria-label={manual === code ? copy.code : party.link}
              value={manual} onFocus={e => e.target.select()} onClick={e => e.currentTarget.select()} />}
            <p>{local ? copy.local : copy.snapshot}</p>
          </>
        )}
      </div>
    </dialog>
  )
}

export function LanternGame({ reducedMotion, sound, paused, onExit }: Props) {
  const { language } = useI18n()
  const copy = lanternCopy[language]
  const party = partyLabels[language]
  const lesson = lessonCopy[language]
  const winner = useRef<HTMLDivElement>(null)
  const [game, setGame] = useState(() => readFestival(location.hash) ?? storedFestival())
  const [invalid, setInvalid] = useState(() => location.hash.startsWith('#lantern=') && !readFestival(location.hash))
  const [panel, setPanel] = useState<Panel | null>(invalid ? 'join' : null)
  const [passing, setPassing] = useState(false)
  const [hint, setHint] = useState(false)
  const [wrong, setWrong] = useState('')
  const [busy, setBusy] = useState(false)
  const [view, setView] = useState(0)
  const lit = game.lights.length
  const player = playerFor(game, lit)
  const done = lit === lampCount
  const finale = done && !busy
  const stage = useStageView(finale ? 'art' : passing ? 'pass' : 'turn')
  const round = rounds[passing ? lit - 1 : lit]
  const move = round?.moves[game.step]
  const guide = !passing && !wrong && (hint || lit === 0)
  const mistake = wrong[0] === move?.[0] ? lesson.wrongWay : lesson.wrongFace
  const state = passing ? round.goal : lampState(game)
  const code = festivalCode(game)
  const artwork = <LanternArt game={game} label={`${copy.lamps} ${lit} / ${lampCount}`} />

  function resetView() {
    setPanel(null)
    setInvalid(false)
    setHint(false)
    setPassing(false)
    setBusy(false)
    setWrong('')
    setView(v => v + 1)
  }

  useEffect(() => {
    function loadHash() {
      if (!location.hash.startsWith('#lantern=')) return
      resetView()
      const next = readFestival(location.hash)
      if (next) setGame(next)
      else { setInvalid(true); setPanel('join') }
    }
    window.addEventListener('hashchange', loadHash)
    return () => window.removeEventListener('hashchange', loadHash)
  }, [])

  useEffect(() => {
    if (!busy) return
    const id = window.setTimeout(() => setBusy(false), 480)
    return () => window.clearTimeout(id)
  }, [busy])

  function update(next: Festival) {
    saveFestival(next)
    setGame(next)
  }

  const enabled = !paused && !panel && !busy && !passing && !wrong && !done
  function turn(choice: string) {
    if (!enabled) return
    const next = playTurn(game, choice)
    if (sound) clickSound(!!next && next.step === 0)
    setBusy(!reducedMotion)
    if (!next) {
      setWrong(choice)
      return
    }
    update(next)
    setHint(false)
    if (next.step === 0) setPassing(true)
  }

  const share = <button onClick={() => setPanel('share')} aria-label={copy.share}><Share2 /></button>
  const tools = (
    <div className="festival-tools">
      <button onClick={onExit}><ArrowLeft />{copy.exit}</button>
      <button onClick={() => setPanel('join')}><Ticket />{copy.join}</button>
      {(lit > 0 || game.step > 0) && <button onClick={() => setPanel('restart')}><RotateCcw />{copy.restart}</button>}
    </div>
  )
  return (
    <>
      {finale ? (
        <section ref={stage} className="play-space festival-finale">
          <div className="festival-winner" ref={winner}>
            <h2>{copy.final}</h2>
            <button className="festival-gallery" onClick={() => setPanel('preview')} aria-label={copy.view}>
              {artwork}<Maximize2 />
            </button>
            <div className="action-pair">
              <button className="tile-button emerald" onClick={() => setPanel('share')}><Share2 />{copy.share}</button>
              <ArtDownload root={winner} />
            </div>
            {tools}
          </div>
        </section>
      ) : (
        <section ref={stage} className="play-space festival-space" aria-label={copy.title}>
          <CubeStage state={wrong ? applyMoves(state, wrong) : state} reducedMotion={reducedMotion}
            onMove={enabled ? turn : undefined} guidanceMove={guide ? move : undefined}
            highlightFace={wrong ? move[0] as Face : undefined}
            resetKey={view} celebrate={passing} viewAction={share} />
          <div className="coach-wrap festival-coach">
            <div className="coach-sheet">
              <header>
                <h2>{copy.title}</h2>
                {!lit && !game.step ? <TeamSize count={game.players} change={players => update({ ...game, players })} />
                  : <button className="festival-team" onClick={() => setPanel('restart')} aria-label={copy.team}>
                    <UsersRound size={18} />{game.players} {party.people}
                  </button>}
              </header>
              <button className="festival-gallery" onClick={() => setPanel('preview')} aria-label={copy.view}>
                {artwork}<Maximize2 />
              </button>
              <div className="festival-task">
                <div aria-live="polite">
                  <strong>{party.player} {passing ? playerFor(game, lit - 1) : player} · {passing ? copy.lit : party.levels[round.level]}</strong>
                  <p>{passing ? `${copy.lamps} ${lit} / ${lampCount}` : wrong ? mistake : guide ? copy.hint : copy.goal}</p>
                </div>
                <div className="festival-target"><PartyTarget state={round.goal} /></div>
              </div>
              {passing ? (
                <div className="action-pair">
                  <button className="tile-button emerald" disabled={busy} onClick={resetView}>
                    <Hand />{party.player} {player} · {party.lobby}
                  </button>
                  <button className="tile-button" onClick={() => setPanel('share')}><Share2 />{party.pass}</button>
                </div>
              ) : (
                <>
                  <div className="festival-picker">
                    <div role="group" aria-label={copy.color}>
                      {lampColors.map((color, i) =>
                        <button key={i} aria-pressed={game.color === i} aria-label={copy.colors[i]}
                          onClick={() => update({ ...game, color: i })}>
                          <i style={{ background: color }}>{game.color === i && <Check size={16} />}</i>
                        </button>)}
                    </div>
                    <span>{game.step + 1} / {round.moves.length}</span>
                    <button aria-pressed={hint} onClick={() => { setView(v => v + 1); setHint(!hint) }}>
                      <Lightbulb />{lesson.hint}
                    </button>
                  </div>
                  {wrong ? (
                    <button className="tile-button emerald" disabled={busy} onClick={() => { setWrong(''); setHint(true) }}>
                      <Undo2 />{lesson.undo}<MoveCue move={wrong} />
                    </button>
                  ) : (
                    <>
                      <div className="direct-tip-pill">
                        <Hand size={15} aria-hidden="true" />
                        <span>{directOperationHint(language)}</span>
                      </div>
                      <AssistControls>
                        <div className="action-pair">
                          {[move[0], move[0] + "'"].map(choice =>
                            <button key={choice} className={'tile-button' + (guide && choice === move ? ' emerald' : '')}
                              disabled={!enabled} onClick={() => turn(choice)}><MoveCue move={choice} /></button>)}
                        </div>
                      </AssistControls>
                    </>
                  )}
                </>
              )}
              {tools}
            </div>
          </div>
        </section>
      )}
      {!done && <aside className="festival-rule"><UsersRound />{copy.how}</aside>}
      {panel && <FestivalDialog key={code} panel={panel} game={game} invalid={invalid}
        close={() => { setPanel(null); setInvalid(false) }}
        replace={next => { update(next); resetView() }} />}
    </>
  )
}
