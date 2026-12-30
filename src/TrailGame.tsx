import { appPath } from './appPath'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Eye, Sparkles, Star } from 'lucide-react'
import type { TwistyPlayer } from 'cubing/twisty'
import { useI18n } from './i18n'
import { PuzzleIcon, PuzzleStrip, type PickPuzzle } from './Hub'
import { journey, journeyCopy, journeyPath, readStamps, trailRound } from './journey'
import { StageBase, Mascot } from './ThemeWorld'
import { rememberPreference } from './themes'
import { PuzzleCue } from './PuzzleCue'
import { clickSound } from './clickSound'
import { SocialButton } from './SocialShare'
import { SkillBurst } from './SkillBurst'
import type { PuzzleId } from './puzzles/types'

type Props = {
  id: PuzzleId
  sound: boolean
  reducedMotion: boolean
  paused: boolean
  choose: PickPuzzle
  onTeam: () => void
}

export function TrailGame({ id, paused, sound, reducedMotion, choose, onTeam }: Props) {
  const { language, t } = useI18n()
  const ui = journeyCopy[language]
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<TwistyPlayer | null>(null)
  const { playerId, setup, solution } = trailRound(id)
  const index = journey.indexOf(id)
  const [ready, setReady] = useState(false)
  const [stamps, setStamps] = useState(readStamps)
  const [step, setStep] = useState(0)
  const [demo, setDemo] = useState<number | null>(0)
  const [wrong, setWrong] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const won = step === solution.length
  const last = setup[setup.length - 1 - step]
  const pattern = [...setup, ...solution.slice(0, step)]
  const before = demo !== null ? setup.slice(0, demo) : busy ? pattern.slice(0, -1) : pattern
  const base = before.join(' ')
  const turn = demo !== null ? setup[demo] : busy ? pattern.at(-1) : undefined
  const next = [...journey.slice(index + 1), ...journey.slice(0,index)].find(p => !stamps.includes(p))
  const complete = stamps.length === journey.length

  useEffect(() => {
    if (import.meta.env.MODE === 'test') return
    let live = true
    import('cubing/twisty').then(({ TwistyPlayer }) => {
      if (!live || !host.current) return
      const model = new TwistyPlayer({
        puzzle: playerId, visualization: '3D', controlPanel: 'none', background: 'none',
        hintFacelets: 'none', cameraLatitude: 25, cameraLongitude: 33,
        cameraDistance: id === 'pyraminx' ? 5.2 : 5.5, experimentalSetupAnchor: 'start',
      })
      player.current = model
      host.current.replaceChildren(model)
      setReady(true)
    }).catch(() => { if (live) setFailed(true) })
    return () => {
      live = false
      player.current?.pause()
      player.current?.remove()
      player.current = null
    }
  }, [id, playerId])

  useEffect(() => {
    const model = player.current
    if (!model || !ready) return
    model.pause()
    if (paused) return
    model.experimentalSetupAlg = reducedMotion && turn ? (base + ' ' + turn).trim() : base
    model.alg = turn && !reducedMotion ? turn : ''
    model.jumpToStart({ flash: false })
    if (turn && !reducedMotion) model.play()
  }, [base, turn, paused, ready, reducedMotion])

  useEffect(() => {
    if (paused || (!ready && !failed && import.meta.env.MODE !== 'test')) return
    if (demo !== null) {
      const timer = window.setTimeout(() => setDemo(demo + 1 === setup.length ? null : demo + 1), reducedMotion ? 800 : 1300)
      return () => clearTimeout(timer)
    }
    if (busy) {
      const timer = window.setTimeout(() => setBusy(false), reducedMotion ? 0 : 850)
      return () => clearTimeout(timer)
    }
  }, [paused, demo, setup.length, ready, failed, busy, reducedMotion])

  function guess(move: string) {
    if (paused || won || busy || demo !== null) return
    const correct = solution[step] === move
    if (sound) clickSound(correct && step + 1 === solution.length)
    setWrong(!correct)
    if (!correct) return
    setBusy(true)
    setStep(step + 1)
    if (step + 1 === solution.length && !stamps.includes(id)) {
      rememberPreference('stamp:' + id, 'won')
      setStamps([...stamps, id])
    }
  }

  function replay() {
    setWrong(false)
    setStep(0)
    setDemo(0)
  }

  return (
    <>
      <PuzzleStrip id={id} play choose={choose} earned={stamps} />
      <section className="play-space trail-stage" aria-label={ui.trail}>
        <div className="cube-stage">
          <div className="cube-scene">
            <StageBase />
            <div className="cube-shadow" />
            <div className="cube-model trail-model" ref={host} aria-label={ui.puzzles[index]}>
              <PuzzleIcon id={id} />
            </div>
            {won && !reducedMotion && <SkillBurst />}
          </div>
          <div className="view-tools trail-score"><Star fill="currentColor" />{ui.progress} {stamps.length} / 6</div>
        </div>
        <div className="coach-wrap">
          <div className="coach-sheet trail-sheet">
            <Mascot mood={won ? 'win' : wrong ? 'oops' : demo !== null ? 'hint' : 'idle'} />
            <div className="lesson-badge"><Sparkles />{ui.puzzles[index]} · {index + 1} / 6</div>
            <h2>{won ? complete ? ui.all : ui.solved : ui.yourTurn}</h2>
            <p>{complete && won ? ui.finish : demo !== null ? ui.trailIntro : ui.trailTips[index]}</p>
            {failed && <p role="alert">{t('practice.status.error')}</p>}
            <div className="trail-combo" aria-live="polite">
              {demo !== null ? ui.setup : won ? <Check /> : ui.last}
              {setup.map((move, i) => (
                <span key={i} data-done={i >= setup.length - step}
                  aria-current={i === (demo ?? setup.length - 1 - step) ? 'step' : undefined}>
                  {demo !== null && i > demo ? '?' : <PuzzleCue move={move} puzzle={id} compact />}
                </span>
              ))}
            </div>
            {wrong && <p role="alert">{ui.wrong}</p>}
            {won ? <button className="tile-button emerald" onClick={() => next ? choose(next, true) : onTeam()}>
              {next ? ui.next : ui.party}<ArrowRight />
            </button> : (
              <div className="action-pair">
                {[last.replace("'", ''), last.replace("'", '') + "'"].map(m => (
                  <button className="tile-button emerald" key={m} onClick={() => guess(m)} disabled={busy || demo !== null || paused}>
                    <PuzzleCue move={m} puzzle={id} compact />
                  </button>
                ))}
              </div>
            )}
            {won && <SocialButton kind="trail" puzzle={id} finished title={ui.puzzles[index] + ' · ' + ui.solved}
              url={new URL(appPath(journeyPath(id, true)), location.origin).href} />}
            <button className="text-button" onClick={replay} disabled={busy || demo !== null}>
              <Eye />{won ? ui.retry : ui.show}
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
