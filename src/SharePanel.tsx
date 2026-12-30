import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Copy, Download, Link, LoaderCircle, RectangleVertical, Share2, Square, X } from 'lucide-react'
import { siFacebook, siInstagram, siLine, siSnapchat, siTelegram, siTiktok, siWhatsapp, siX } from 'simple-icons'
import { useI18n } from './i18n'
import { PuzzleIcon } from './Hub'
import { PartyTarget } from './PartyTarget'
import { partyLabels } from './partyLabels'
import { canSendFile, composeLink, publicLink, type CardFormat, type PhotoApp, type ShareContent, type SocialNetwork } from './social'
import { socialCopy } from './socialCopy'
import logo from './art/logo.svg'

const platforms = {
  WhatsApp: siWhatsapp, Instagram: siInstagram, TikTok: siTiktok, Snapchat: siSnapchat,
  Facebook: siFacebook, Telegram: siTelegram, X: siX, LINE: siLine,
}
type Platform = PhotoApp | SocialNetwork
function forPhoto(name: Platform): name is PhotoApp {
  return name === 'Snapchat' || name === 'Instagram' || name === 'TikTok'
}

type Props = ShareContent & { close: () => void }

// Render before the next tap. iOS requires share() within the user's gesture,
// so waiting for a canvas export inside the click handler can lose activation.
function Poster({ content, format, caption, onReady }: {
  content: ShareContent; format: CardFormat; caption: string
  onReady: (file: File | null) => void
}) {
  const { language } = useI18n()
  const ui = socialCopy[language]
  const vector = useRef<HTMLDivElement>(null)
  const [image, setImage] = useState<string>()
  const [failed, setFailed] = useState(false)
  // Keep a stable snapshot if an underlying game or timer rerenders.
  const initial = useRef(content)
  useEffect(() => {
    let live = true
    let src: string | undefined
    const { kind, title, artwork, code, url } = initial.current
    const art = vector.current?.querySelector('svg') ?? artwork?.() ?? null
    import('./socialPoster').then(m => m.createSocialPoster({
      kind, title, code, url: publicLink(url), artwork: art, format, caption,
    })).then(blob => {
      if (!live) return
      src = URL.createObjectURL(blob)
      setImage(src)
      onReady(new File([blob], 'SolveJoy-' + (code || kind) + '-' + format + '.png', { type: 'image/png' }))
    }).catch(() => {
      if (!live) return
      setFailed(true)
      onReady(null)
    })
    return () => {
      live = false
      if (src) URL.revokeObjectURL(src)
    }
  }, [format, caption, onReady])
  return (
    <div className="post-frame" data-format={format}>
      <div hidden ref={vector}>{content.cube ? <PartyTarget state={content.cube} />
        : content.puzzle ? <PuzzleIcon id={content.puzzle} /> : null}</div>
      {image ? <img src={image} alt={content.title} /> : failed ? <p role="alert">{ui.failed}</p>
        : <p role="status"><LoaderCircle />{ui.loading}</p>}
    </div>
  )
}

export default function SharePanel(props: Props) {
  const { url, kind, code, title, close, finished } = props
  const { t, language } = useI18n()
  const ui = socialCopy[language]
  const dialog = useRef<HTMLDialogElement>(null)
  const [format, setFormat] = useState<CardFormat>('story')
  const [selected, setSelected] = useState<Platform>()
  const [file, setFile] = useState<File | null>(null)
  const [manual, setManual] = useState('')
  const [status, setStatus] = useState<'link' | 'text' | 'failed' | 'saved' | null>(null)
  const [sending, setSending] = useState(false)
  const caption = kind === 'cube' || kind === 'puzzle' || kind === 'trail' ? ui[kind]
    : !finished ? ui.invite : kind === 'party' ? ui.challenge : ui.finish
  const summary = [title + ' · SolveJoy', caption, code].filter(Boolean).join('\n')
  const publicUrl = publicLink(url)
  const shareText = [summary, publicUrl].filter(Boolean).join('\n')
  const canSend = file && canSendFile(file)
  const nativeLink = !!publicUrl && typeof navigator.share === 'function'

  useEffect(() => {
    const node = dialog.current!
    if (node.showModal) node.showModal()
    else node.setAttribute('open', '')
    return () => node.close?.()
  }, [])
  useEffect(() => {
    if (!status || status === 'failed') return
    const timer = setTimeout(() => setStatus(null), 2200)
    return () => clearTimeout(timer)
  }, [status])

  function resize(next: CardFormat) {
    if (next === format) return
    setSelected(undefined)
    setFile(null)
    setFormat(next)
    setStatus(null)
  }

  async function copy(which: 'text' | 'link') {
    const value = which === 'text' ? shareText : url
    try {
      await navigator.clipboard.writeText(value)
      setStatus(which)
      setManual('')
    } catch {
      setStatus(null)
      setManual(value)
    }
  }

  async function send(data: ShareData) {
    setStatus(null)
    setSending(true)
    try {
      await navigator.share(data)
    } catch (error) {
      if (!(error && typeof error === 'object' && 'name' in error && error.name === 'AbortError')) setStatus('failed')
    } finally { setSending(false) }
  }

  function save() {
    if (!file) return
    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(file)
    anchor.download = file.name
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(anchor.href), 30000)
    setStatus('saved')
  }

  function photo(name: Platform) {
    setSelected(name)
    setStatus(null)
    if (canSend) void send({ files: [file] })
  }

  const help = selected ? (canSend ? ui.choose : ui.upload).replace('{app}', selected) : ''
  const copied = partyLabels[language].copied
  return createPortal(
    <dialog className="social-panel" aria-label={t('share.cardLabel')} ref={dialog}
      onKeyDown={e => e.stopPropagation()} onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="post-sheet">
        <header>
          <img src={logo} alt="" />
          <h2>{ui.heading}</h2>
          <button aria-label={t('utility.close')} onClick={close}><X /></button>
        </header>
        <div className="post-preview">
          <Poster key={format} content={props} format={format} caption={caption} onReady={setFile} />
          <div className="post-formats">
            <button aria-pressed={format === 'story'} onClick={() => resize('story')}><RectangleVertical />{ui.story} 9:16</button>
            <button aria-pressed={format === 'square'} onClick={() => resize('square')}><Square />{ui.square} 1:1</button>
          </div>
        </div>
        <div className="post-options">
          <div className="post-platforms">
            {(Object.keys(platforms) as Platform[]).map(name => {
              const icon = platforms[name]
              const inner = <><span style={{ backgroundColor: '#' + icon.hex }}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} /></svg>
              </span>{name}</>
              const target = !forPhoto(name) && composeLink(name, summary, url)
              return target ? <a key={name} data-app={name} href={target} target="_blank"
                rel="noreferrer noopener">{inner}</a>
                : <button key={name} data-app={name} disabled={sending || !file}
                  aria-pressed={selected === name} onClick={() => photo(name)}>{inner}</button>
            })}
          </div>
          <div className="post-actions">
            {canSend && <button className="post-primary" disabled={sending} onClick={() => send({ files: [file] })}>
              <Share2 />{ui.send}
            </button>}
            <button className={canSend ? '' : 'post-primary'} onClick={save} disabled={!file}>
              {status === 'saved' ? <Check /> : <Download />}{status === 'saved' ? ui.downloaded : ui.save}
            </button>
            {nativeLink && <button disabled={sending} onClick={() => send({ title, text: summary, url: publicUrl })}>
              <Share2 />{ui.native}
            </button>}
          </div>
          <div className="post-actions">
            <button onClick={() => copy('link')}>{status === 'link' ? <Check /> : <Link />}{status === 'link' ? copied : t('share.copy')}</button>
            <button onClick={() => copy('text')}>{status === 'text' ? <Check /> : <Copy />}{status === 'text' ? copied : ui.caption}</button>
          </div>
          <div className="post-info" aria-live="polite">
            {status === 'failed' && <p role="alert">{ui.error}</p>}
            {manual && <label>{ui.help}<textarea readOnly rows={3} value={manual} onFocus={e => e.target.select()} /></label>}
            {help && <p>{help}</p>}
            {!publicUrl && !help && <p>{ui.local}</p>}
            <a href={url} title={url}>{url}</a>
          </div>
        </div>
      </div>
    </dialog>, document.body,
  )
}
