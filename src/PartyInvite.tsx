import { appPath } from './appPath'
import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, Check, Copy, Download, Hand, Link, LoaderCircle, UsersRound, X } from 'lucide-react'
import { useI18n } from './i18n'
import { PartyTarget } from './PartyTarget'
import { decodeRelay, encodeRelay, invitationFor, patterns, type Relay } from './party'
import { partyLabels } from './partyLabels'
import { SocialButton } from './SocialShare'
import { CubeThemeContext, cubeThemes } from './themes'
import './PartyInvite.css'

type InviteProps = {
  game: Relay
  close: () => void
  join: (game: Relay) => void
  mode: 'invite' | 'join' | 'pass'
}

const errors = {
  zh: ['请手动复制下方内容。', '图卡保存失败，请重试。'],
  'zh-Hant': ['請手動複製下方內容。', '圖卡儲存失敗，請再試一次。'],
  en: ['Copy the text below manually.', 'Could not save the card. Try again.'],
  ja: ['下のテキストをコピーしてください。', 'カードを保存できません。もう一度お試しください。'],
  ko: ['아래 내용을 직접 복사하세요.', '카드를 저장하지 못했어요. 다시 시도해 주세요.'],
  ru: ['Скопируй текст ниже вручную.', 'Не удалось сохранить карточку. Попробуй ещё раз.'],
  es: ['Copia el texto de abajo manualmente.', 'No se pudo guardar la tarjeta. Inténtalo de nuevo.'],
  pt: ['Copie o texto abaixo manualmente.', 'Não foi possível salvar o cartão. Tente novamente.'],
  de: ['Kopiere den Text unten manuell.', 'Karte konnte nicht gespeichert werden. Versuch es nochmal.'],
  fr: ['Copie le texte ci-dessous.', 'Impossible d’enregistrer la carte. Réessaie.'],
}

function Preview({ game }: { game: Relay }) {
  const { language } = useI18n()
  const copy = partyLabels[language]
  const { level, players, theme, moves } = game
  const pattern = patterns[level]
  return (
    <div className="relay-preview">
      <div aria-hidden="true">
        <CubeThemeContext.Provider value={theme}>
          <PartyTarget state={pattern.goal} />
        </CubeThemeContext.Provider>
      </div>
      <div>
        <strong>{copy.levels[level]}</strong>
        <span>{copy.skins[cubeThemes.indexOf(theme)]} · {moves.length} / {pattern.moves.length} {copy.steps}</span>
        <span><UsersRound size={17} />{players === 1 ? copy.solo : `${players} ${copy.people}`}</span>
      </div>
    </div>
  )
}

function JoinForm({ join }: Pick<InviteProps, 'join'>) {
  const { language } = useI18n()
  const copy = partyLabels[language]
  const [entry, setEntry] = useState('')
  const [invalid, setInvalid] = useState(false)
  // Accept a pasted invitation as well as its short code, without navigating.
  const code = entry.trim().replace(/^https?:\/\/[^?#]+\/\?mode=party#play=/i, '')
  const incoming = decodeRelay(code)
  return (
    <form className="relay-join" onSubmit={event => {
      event.preventDefault()
      if (incoming) join(incoming)
      else setInvalid(true)
    }}>
      <input aria-label={copy.code} aria-invalid={invalid} value={entry} spellCheck={false}
        autoCapitalize="characters" autoComplete="off" maxLength={256} placeholder={copy.code}
        onChange={event => { setEntry(event.target.value); setInvalid(false) }} />
      {invalid && <p role="alert">{copy.bad}</p>}
      {incoming ? <Preview game={incoming} /> : <p>{copy.together}</p>}
      <button type="submit" className="tile-button emerald">{copy.enter}<ArrowRight /></button>
    </form>
  )
}

function RelayActions({ game, close, mode }: Omit<InviteProps, 'join'>) {
  const { language } = useI18n()
  const copy = partyLabels[language]
  const [feedback, setFeedback] = useState<'code' | 'link' | 'saved' | 'failed' | null>(null)
  const codeId = useId()
  const [manual, setManual] = useState('')
  const [saving, setSaving] = useState(false)
  const { hostname, origin } = window.location
  const local = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|0\.0\.0\.0)$/.test(hostname)
  const shared = invitationFor(game)
  const [card, setCard] = useState<{ src: string; filename: string; blob: Blob }>()
  useEffect(() => {
    if (mode !== 'invite' || !window.Image.prototype.decode) return
    let live = true
    let src: string | undefined
    import('./partyCard').then(m => m.createPartyCard(game, language)).then(({ blob, filename }) => {
      if (!live) return
      src = URL.createObjectURL(blob)
      setCard({ src, filename, blob })
    }).catch(() => { /* Fall back to the vector preview, keep sharing available. */ })
    return () => {
      live = false
      if (src) URL.revokeObjectURL(src)
    }
  }, [game, language, mode])
  const code = encodeRelay(shared)
  const link = origin + appPath('/?mode=party#play=') + code

  useEffect(() => {
    if (!feedback || feedback === 'failed') return
    const timer = window.setTimeout(() => setFeedback(null), 2400)
    return () => window.clearTimeout(timer)
  }, [feedback])

  async function copyText(kind: 'code' | 'link') {
    const value = kind === 'code' ? code : link
    try {
      await navigator.clipboard.writeText(value)
      setManual('')
      setFeedback(kind)
    } catch {
      setManual(value)
      setFeedback(null)
    }
  }

  async function save() {
    setSaving(true)
    setManual('')
    try {
      if (card) {
        const link = document.createElement('a')
        link.download = card.filename
        link.href = card.src
        link.click()
      } else {
        const { savePartyCard } = await import('./partyCard')
        await savePartyCard(game, language)
      }
      setFeedback('saved')
    } catch {
      setFeedback('failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {card ? <img className="party-card-preview" src={card.src} alt={copy.levels[game.level] + ' · ' + copy.picture} />
        : <Preview game={shared} />}
      {game.players > 1 && <p>{copy.rules}</p>}
      {mode === 'pass' && <button className="tile-button emerald" onClick={close}>
        <Hand />{copy.hand}
      </button>}
      <div className="relay-share">
        <button className="relay-code" onClick={() => copyText('code')} aria-label={copy.copy} aria-describedby={codeId}>
          <code id={codeId}>{code}</code>
          <span aria-live="polite">{feedback === 'code' ? <><Check />{copy.copied}</> : <><Copy />{copy.copy}</>}</span>
        </button>
        <button onClick={() => copyText('link')} aria-live="polite">
          {feedback === 'link' ? <><Check />{copy.copied}</> : <><Link />{copy.link}</>}
        </button>
        <button onClick={save} disabled={saving} aria-live="polite">
          {saving ? <LoaderCircle /> : feedback === 'saved' ? <Check /> : <Download />}
          {feedback === 'saved' ? copy.saved : copy.save}
        </button>
      </div>
      <SocialButton kind="party" title={copy.levels[game.level]} url={link} code={code}
        cube={card ? undefined : patterns[game.level].goal}
        finished={game.moves.length > shared.moves.length} artwork={() => card?.blob ?? null} />
      {manual && <label>{errors[language][0]}
        <input key={manual} readOnly value={manual} onFocus={e => e.target.select()} onClick={e => e.currentTarget.select()} />
      </label>}
      {feedback === 'failed' && <p role="alert">{errors[language][1]}</p>}
      {local && <p>{copy.local}</p>}
    </>
  )
}

export function PartyInvite({ game, close, join, mode }: InviteProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const { language, t } = useI18n()
  const copy = partyLabels[language]
  const player = game.moves.length % game.players + 1
  const title = mode === 'pass' ? `${copy.player} ${player} · ${copy.lobby}` : copy[mode]
  useEffect(() => {
    const node = dialog.current!
    if (node.showModal) node.showModal()
    else node.setAttribute('open', '')
    node.querySelector<HTMLElement>('.relay-join input, .tile-button, .relay-code')?.focus()
    return () => node.close?.()
  }, [mode])

  return (
    <dialog ref={dialog} className="party-invite" aria-labelledby={titleId}
      onKeyDown={event => event.stopPropagation()} onCancel={event => { if (event.target === event.currentTarget) close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div>
        <header>
          <h2 id={titleId}>{title}</h2>
          <button aria-label={t('utility.close')} onClick={close}><X /></button>
        </header>
        {mode === 'join' ? <JoinForm join={join} /> :
          <RelayActions key={language + mode + encodeRelay(game)} game={game} close={close} mode={mode} />}
      </div>
    </dialog>
  )
}
