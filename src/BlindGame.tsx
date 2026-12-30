import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Download, Gift, Hand, Lightbulb, Link, RotateCcw, Sparkles, Ticket, Undo2, X } from 'lucide-react'
import { appPath } from './appPath'
import { blindCode, blindPuzzle, newBlind, readBlind, ROUNDS, type BlindRun } from './blind'
import { BlindArt, ClosedBox } from './BlindArt'
import { saveBlindArt } from './blindSave'
import { blindLabels } from './blindLabels'
import { clickSound } from './clickSound'
import { FACES, type Face } from './cube'
import { AssistControls } from './DirectGizmo'
import { directOperationHint } from './directTurn'
import { useI18n } from './i18n'
import { CubeStage } from './LessonBoard'
import { lessonCopy } from './lessonCopy'
import { MoveCue } from './MoveCue'
import { partyLabels } from './partyLabels'
import { SocialButton } from './SocialShare'
import { StickerIcon } from './StickerArt'
import { CubeThemeContext } from './themes'
import { Mascot } from './ThemeWorld'
import { useStageView } from './useStageView'
import './BlindGame.css'

type Props = { reducedMotion: boolean; sound: boolean; paused?: boolean; onExit: () => void }
type Phase = 'pick' | 'pass' | 'turn' | 'miss' | 'hit' | 'art'

function phaseOf(run: BlindRun): Phase {
  return run.waiting ? 'pass' : run.picks.length === ROUNDS ? 'art' : 'pick'
}

function fromAddress() {
  const hash = window.location.hash
  const code = hash.startsWith('#blind=') ? hash.slice(7) : ''
  const game = code ? readBlind(code) : null
  return { game: game ?? newBlind(), invalid: !!code && !game }
}

function Badge({ face }: { face: Face }) {
  return <i className="duo-orb" data-orb={face}><StickerIcon theme="cosmos" face={face} /></i>
}

function Share({ code, title, artwork }: { code: string; title: string; artwork?: () => SVGSVGElement | null }) {
  const { language } = useI18n()
  const ui = blindLabels[language]
  const party = partyLabels[language]
  const [copied, setCopied] = useState('')
  const [manual, setManual] = useState('')
  const link = new URL(appPath('/?mode=blind#blind=' + code), window.location.origin)
  const local = /^(localhost|127\.[\d.]+|\[::1\]|0\.0\.0\.0)$/.test(link.hostname)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(''), 2200)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(value)
      setManual('')
    } catch {
      setManual(value)
    }
  }
  return (
    <div className="duo-share">
      <button onClick={() => copy(code)} aria-label={ui.copy} title={ui.copy}>
        <code>{code}</code>{copied === code ? <Check /> : <Copy />}
      </button>
      <button onClick={() => copy(link.href)}>
        <Link />{copied === link.href ? party.copied : artwork ? ui.link : party.link}
      </button>
      {manual && <input aria-label={manual === code ? ui.code : party.link} readOnly value={manual} onFocus={e => e.target.select()} />}
      <div className="duo-social">
        <SocialButton kind="blind" title={title} url={link.href} code={code} finished={!!artwork} artwork={artwork} />
      </div>
      {local && <small>{ui.local}</small>}
    </div>
  )
}

export function BlindGame({ reducedMotion, sound, paused, onExit }: Props) {
  const { language, t } = useI18n()
  const ui = blindLabels[language]
  const party = partyLabels[language]
  const [initial] = useState(fromAddress)
  const [run, setRun] = useState(initial.game)
  const [phase, setPhase] = useState<Phase>(() => phaseOf(initial.game))
  const [joining, setJoining] = useState(initial.invalid)
  const [invalid, setInvalid] = useState(initial.invalid)
  const [entry, setEntry] = useState('')
  const [hint, setHint] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | 'error'>()
  const art = useRef<SVGSVGElement>(null)

  const puzzle = useMemo(() => blindPuzzle(run.seed), [run.seed])
  const waiting = phase === 'pass'
  const finished = phase === 'art'
  const hit = phase === 'hit'
  const miss = phase === 'miss'
  const picking = phase === 'pick'
  const index = Math.min(ROUNDS - 1, run.picks.length - Number(run.waiting || hit))
  const round = puzzle.rounds[index]
  const selected = round.clues[run.picks[index]]
  const state = picking || hit ? round.after : miss ? round.miss : round.before
  const player = (index + Number(!picking)) % 2 ? 'B' : 'A'
  const choices = [round.move[0], round.move[0] + "'"]
  const stars = run.picks.map((pick, i) => puzzle.rounds[i].clues[pick].color)
  const code = blindCode(run)
  const name = ui.names[puzzle.family]
  const label = (face: Face) => ui.stickers[FACES.indexOf(face)]
  const locked = paused || busy || joining
  const stage = useStageView(phase)

  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setBusy(false), 390)
    return () => clearTimeout(timer)
  }, [busy])

  useEffect(() => {
    function restore() {
      if (new URLSearchParams(window.location.search).get('mode') !== 'blind') return
      const incoming = fromAddress()
      setRun(incoming.game)
      setPhase(phaseOf(incoming.game))
      setInvalid(incoming.invalid)
      setJoining(incoming.invalid)
      setEntry('')
      setHint(false)
      setBusy(false)
      setSaveStatus(undefined)
    }
    window.addEventListener('hashchange', restore)
    return () => window.removeEventListener('hashchange', restore)
  }, [])

  function commit(game: BlindRun, next = phaseOf(game)) {
    const url = new URL(window.location.href)
    url.searchParams.set('mode', 'blind')
    url.hash = 'blind=' + blindCode(game)
    window.history.replaceState(null, '', url)
    setRun(game)
    setPhase(next)
    setEntry('')
    setJoining(false)
    setInvalid(false)
    setHint(false)
    setSaveStatus(undefined)
  }

  function turn(move: string) {
    if (locked || phase !== 'turn') return
    if (!choices.includes(move)) return setHint(true)
    const correct = move === round.move
    if (sound) clickSound(correct)
    setBusy(!reducedMotion)
    if (correct) commit({ ...run, waiting: false }, 'hit')
    else setPhase('miss')
  }

  async function save() {
    if (!art.current) return
    setSaveStatus('saving')
    try {
      await saveBlindArt(art.current, code)
      setSaveStatus('saved')
    } catch {
      setSaveStatus('error')
    }
  }

  const title = finished ? ui.result : waiting ? ui.pass + ' ' + player : hit ? ui.hit
    : player + ' · ' + (picking ? ui.pick : ui.turn)

  function panel() {
    if (joining) return (
      <form className="duo-join" onSubmit={e => {
        e.preventDefault()
        const incoming = readBlind(entry)
        if (incoming) commit(incoming)
        else setInvalid(true)
      }}>
        <h2>{ui.join}</h2>
        <p>{ui.joinHelp}</p>
        <input autoFocus aria-label={ui.code} aria-invalid={invalid} placeholder="S0000-0000"
          value={entry} maxLength={256} onChange={e => { setEntry(e.target.value); setInvalid(false) }} />
        {invalid && <p role="alert">{party.bad}</p>}
        <button className="tile-button emerald" type="submit">{ui.accept}<ArrowRight /></button>
        <button type="button" className="text-button" onClick={() => { setJoining(false); setInvalid(false) }}>
          <X />{t('utility.close')}
        </button>
      </form>
    )
    if (finished) return (
      <>
        <p>{ui.credit}</p>
        <div className="duo-credits">
          {['A', 'B'].map((p, n) => <div key={p}><b>{p}</b>
            {stars.filter((_, i) => i % 2 === n).map((face, i) => <Badge key={i} face={face} />)}
          </div>)}
        </div>
        <button className="tile-button emerald" onClick={save} disabled={saveStatus === 'saving'}>
          <Download />{saveStatus === 'saved' ? party.saved : party.save}
        </button>
        {saveStatus === 'error' && <p role="alert">{ui.error}</p>}
        <Share key={code} code={code} title={name} artwork={() => art.current} />
        <button className="text-button" disabled={saveStatus === 'saving'} onClick={() => commit(newBlind(run.seed))}>
          <RotateCcw />{ui.replay}
        </button>
      </>
    )
    if (waiting) return (
      <>
        <p>{ui.hand}</p>
        <button className="tile-button emerald" onClick={() => setPhase('turn')}>
          <Hand />{player} · {ui.take}
        </button>
        <Share key={code} code={code} title={ui.title} />
      </>
    )
    if (picking) return (
      <>
        <p>{index ? ui.swap : ui.start}</p>
        <div className="duo-tiles">
          {round.clues.map(({ color }, i) => (
            <button key={color} disabled={locked} onClick={() => {
              if (sound) clickSound(false)
              commit({ ...run, picks: [...run.picks, i], waiting: true })
            }}>
              <Badge face={color} />{label(color)}
            </button>
          ))}
        </div>
      </>
    )
    if (hit) return (
      <>
        <p className="duo-hit"><Check />{label(selected.color)} · {index + 1} / {ROUNDS}</p>
        <button className="tile-button emerald" disabled={locked} onClick={() => setPhase(phaseOf(run))}>
          {index === ROUNDS - 1 ? <><Gift />{ui.open}</> : <>{ui.lead}<ArrowRight /></>}
        </button>
      </>
    )
    return (
      <>
        <div className="duo-clue"><Badge face={selected.color} />{label(selected.color)}</div>
        {miss ? <>
          <p role="alert">{ui.miss}</p>
          <button className="tile-button emerald" disabled={locked} onClick={() => {
            setBusy(!reducedMotion)
            setHint(true)
            setPhase('turn')
          }}><Undo2 />{party.undo}</button>
        </> : <>
          <p>{ui.assist}</p>
          <div className="direct-tip-pill">
            <Hand size={15} aria-hidden="true" />
            <span>{directOperationHint(language)}</span>
          </div>
          <AssistControls>
            <div className="duo-tiles duo-moves">
              {choices.map(move => {
                const color = (move === round.move ? round.after : round.miss)[selected.tile] as Face
                return <button key={move} onClick={() => turn(move)} disabled={locked}
                  className={hint && move === round.move ? 'duo-focus' : ''}>
                  <Badge face={color} /><span>{label(color)}</span><MoveCue move={move} />
                </button>
              })}
            </div>
          </AssistControls>
          <button className="text-button" aria-pressed={hint} onClick={() => setHint(!hint)}>
            <Lightbulb />{lessonCopy[language].hint}
          </button>
        </>}
      </>
    )
  }

  return (
    <CubeThemeContext value="cosmos">
      <section ref={stage} className="play-space blind-space" aria-label={ui.title} data-still={reducedMotion || paused}>
        <div className="blind-scene">
          {finished ? <BlindArt stars={stars} seed={run.seed} title={name} ref={art} code={code} />
            : waiting ? <ClosedBox /> : (
            <CubeStage key={index} state={state} reducedMotion={reducedMotion} swipeTurns
              celebrate={hit} onMove={phase === 'turn' && !locked ? turn : undefined}
              guidanceMove={phase === 'turn' && hint ? round.move : undefined}
              targetStickers={picking ? round.clues.map(item => item.tile) : [selected.tile]}
              viewAction={false} toolLabel={<span><Sparkles />{picking ? ui.target : hit ? ui.hit : ui.live}</span>} />
          )}
        </div>
        <div className="coach-wrap blind-coach">
          <div className="coach-sheet">
            <Mascot mood={hit || finished ? 'win' : miss ? 'oops' : hint ? 'hint' : 'idle'} />
            <div className="lesson-badge"><Gift />{ui.title}</div>
            {!joining && <>
              {!finished && <div className="duo-trail" aria-label={party.steps}>
                {Array.from({ length: ROUNDS }, (_, i) => <span key={i} aria-current={i === index ? 'step' : undefined}>
                  {stars[i] && (!waiting || i !== index) ? <Badge face={stars[i]} /> : i + 1}
                </span>)}
              </div>}
              <h2 aria-live="polite">{title}</h2>
            </>}
            {panel()}
          </div>
          {!joining && <div className="duo-tools">
            <button onClick={onExit}><ArrowLeft />{ui.exit}</button>
            <button onClick={() => setJoining(true)}><Ticket />{ui.join}</button>
          </div>}
        </div>
      </section>
    </CubeThemeContext>
  )
}
