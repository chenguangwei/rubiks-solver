import QRCode from 'qrcode-generator'
import { publicLink, type CardFormat, type ShareContent } from './social'
import logo from './art/logo.svg'
import fox from './art/fox.webp'
import island from './art/island.webp'
import sky from './art/sky.webp'
import lunar from './art/lunar.webp'
import plush from './art/plush.webp'
import ocean from './art/ocean.webp'
import cosmos from './art/cosmos.webp'

export type SocialPosterInput = {
  format: CardFormat
  title: string
  caption: string
  kind: ShareContent['kind']
  code?: string
  artwork: SVGSVGElement | Blob | null
  url: string
}

const themes = {
  classic: { scene: sky, focus: .09, ink: '#14475a', accent: '#078365', glow: '#feffc8' },
  lunar: { scene: lunar, focus: .04, ink: '#761935', accent: '#bf2939', glow: '#ffe693' },
  plush: { scene: plush, focus: .12, ink: '#63344c', accent: '#ad3566', glow: '#ffde9e' },
  ocean: { scene: ocean, focus: .91, ink: '#093e65', accent: '#037797', glow: '#acfff7' },
  cosmos: { scene: cosmos, focus: .08, ink: '#37216a', accent: '#7044b9', glow: '#ffc7ff' },
}
const sceneFor = {
  cube: themes.classic, blind: themes.cosmos, lantern: themes.lunar,
  party: themes.plush, trail: themes.ocean, puzzle: themes.classic,
}
const paper = '#fffbee'
const display = '"Fredoka Variable","PingFang SC","Hiragino Sans","Apple SD Gothic Neo",system-ui,sans-serif'
const body = '"Nunito Variable",' + display

// Preserve painted SVG attributes and references, but leave layout, clipping
// imposed by the page, hover styles and in-progress CSS animations behind.
function standalone(source: SVGSVGElement) {
  const svg = source.cloneNode(true) as SVGSVGElement
  const box = source.getAttribute('viewBox')?.trim().split(/[ ,]+/).map(Number)
  const size = source.getBoundingClientRect()
  let [x, y, w, h] = box?.length === 4 ? box : [0, 0,
    Number(source.getAttribute('width')) || size.width || 640,
    Number(source.getAttribute('height')) || size.height || 640]
  if (!(w > 0 && h > 0)) throw new Error('Invalid artwork dimensions')
  // A rotated layer can project beyond the normal 3D viewport.
  if (source.isConnected && !source.closest('[hidden]') && source.dataset.theme && source.getBBox) {
    const bounds = source.getBBox()
    const edge = Math.max(w, h) * .035
    const right = Math.max(x + w, bounds.x + bounds.width + edge)
    const bottom = Math.max(y + h, bounds.y + bounds.height + edge)
    x = Math.min(x, bounds.x - edge)
    y = Math.min(y, bounds.y - edge)
    w = right - x
    h = bottom - y
  }

  const refs = new Set<string>()
  const ids = new Set(Array.from(svg.querySelectorAll('[id]'), node => node.id))
  const local = (url: string) => {
    const id = url.split('#')[1]
    if (!id) return ''
    refs.add(id)
    return '#' + id
  }
  function freeze(original: SVGElement, clone: SVGElement) {
    const nodes = [original, ...original.querySelectorAll<SVGElement>('*')]
    const copies = [clone, ...clone.querySelectorAll<SVGElement>('*')]
    for (const [i, node] of nodes.entries()) {
      const copy = copies[i]
      // Inlined theme art usually needs no style reads. Resolve class rules,
      // inherited color and CSS variables where the document supplies them.
      if (node.isConnected && (node === original || node.hasAttribute('class')
        || node.hasAttribute('style') || /var\(|currentColor/.test(node.getAttribute('fill') ?? ''))) {
        const css = getComputedStyle(node)
        for (const name of ['color', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
          'fill-opacity', 'stroke-opacity', 'stop-color', 'stop-opacity', 'font-size', 'font-weight', 'font-family']) {
          const value = css.getPropertyValue(name)
          if (value) {
            copy.style.removeProperty(name)
            copy.setAttribute(name, value)
          }
        }
      }
      if (node === original) copy.removeAttribute('style')
      for (const attr of [...copy.attributes]) {
        if (attr.localName === 'href') attr.value = local(attr.value)
        if (attr.value.includes('url(')) {
          attr.value = attr.value.replace(/url\(["']?([^"')]+)["']?\)/g, (_, ref) => {
            const hash = local(ref)
            return hash ? `url(${hash})` : 'none'
          })
        }
      }
    }
  }
  freeze(source, svg)
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
  for (const id of refs) {
    if (ids.has(id)) continue
    const target = source.ownerDocument.getElementById(id)
    if (!(target instanceof SVGElement)) continue
    ids.add(id)
    const copy = target.cloneNode(true) as SVGElement
    freeze(target, copy)
    defs.append(copy)
  }
  if (defs.childElementCount) svg.prepend(defs)
  svg.setAttribute('viewBox', [x, y, w, h].join(' '))
  svg.setAttribute('width', String(Math.round(1728 * w / Math.max(w, h))))
  svg.setAttribute('height', String(Math.round(1728 * h / Math.max(w, h))))
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  return new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
}

async function load(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

function makeQR(url: URL | null) {
  // Only print a code with sufficient room for distinct modules after resizing.
  if (!url || url.href.length > 384) return null
  const qr = QRCode(0, 'M')
  qr.addData(url.href, 'Byte')
  qr.make()
  return qr
}

type Context = CanvasRenderingContext2D

// Wrap words in Latin text and keep grapheme clusters intact in CJK text.
function fit(ctx: Context, text: string, family: string, width: number, height: number, max: number) {
  const words = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text.trim()), s => s.segment)
    : Array.from(text.trim())
  for (let size = max; ; size -= 2) {
    ctx.font = `700 ${size}px ${family}`
    const lines: string[] = []
    let line = ''
    for (const word of words) {
      if (line && (word === '\n' || ctx.measureText(line + word).width > width)) {
        lines.push(line.trim())
        line = ''
      }
      if (word.trim() || line) line += word
    }
    if (line.trim()) lines.push(line.trim())
    const step = size * 1.15
    if (size <= 22 || (lines.length * step <= height && lines.every(l => ctx.measureText(l).width <= width))) {
      return { lines, size, step: Math.min(step, height / lines.length) }
    }
  }
}

function draw(ctx: Context, input: SocialPosterInput, theme: typeof themes.classic,
  bg: HTMLImageElement, brand: HTMLImageElement, mascot: HTMLImageElement, art: HTMLImageElement | null,
  base: HTMLImageElement | null) {
  const story = input.format === 'story'
  const height = story ? 1920 : 1080
  const url = publicLink(input.url) ? new URL(input.url) : null
  const qr = makeQR(url)
  const { ink, accent, glow } = theme
  const footer = story ? 1285 : qr ? 783 : 817
  const brandY = story ? 192 : 63
  const titleTop = story ? 287 : 121
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  function tile(x: number, y: number, w: number, h: number, radius: number, color: string) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, radius)
    ctx.fill()
  }
  function sparkle(x: number, y: number, r: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.moveTo(0, -r)
    for (let i = 0; i < 4; i++) {
      ctx.quadraticCurveTo(.13 * r, -.14 * r, r, 0)
      ctx.rotate(Math.PI / 2)
    }
    ctx.fillStyle = '#fff4b5'
    ctx.fill()
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.restore()
  }
  const backgroundWidth = (footer + 65) * bg.naturalWidth / bg.naturalHeight
  ctx.drawImage(bg, (1080 - backgroundWidth) * theme.focus, 0, backgroundWidth, footer + 65)
  const centerY = (titleTop + footer) / 2
  const aura = ctx.createRadialGradient(540, centerY, 0, 540, centerY, story ? 690 : 530)
  aura.addColorStop(0, glow + 'c9')
  aura.addColorStop(1, glow + '00')
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, 1080, footer + 55)

  // The wordmark and headline sit below the story viewer's top controls.
  ctx.save()
  ctx.shadowColor = ink + '45'
  ctx.shadowOffsetY = 7
  ctx.shadowBlur = 15
  const badge = story ? 404 : 316
  tile(540 - badge / 2, brandY - badge * .148, badge, badge * .296, badge / 6, paper)
  ctx.restore()
  ctx.drawImage(brand, 540 - badge * .45, brandY - badge * .123, badge * .246, badge * .246)
  ctx.fillStyle = ink
  ctx.font = `700 ${badge * .144}px ${display}`
  ctx.fillText('SolveJoy', 540 + badge * .116, brandY + 3, badge * .63)
  const title = fit(ctx, input.title, display, 900, story ? 224 : 136, story ? 107 : 78)
  title.lines.forEach((line, i) => {
    const y = titleTop + title.step * (i + .5)
    ctx.strokeStyle = paper
    ctx.lineWidth = title.size * .18
    ctx.strokeText(line, 540, y, 900)
    ctx.fillStyle = ink
    ctx.fillText(line, 540, y, 900)
  })
  const top = titleTop + title.step * title.lines.length + (story ? 42 : 28)
  const bottom = footer - (story ? 67 : 46)
  const middle = (top + bottom) / 2
  if (art) {
    const scale = Math.min(916 / art.naturalWidth, (bottom - top) / art.naturalHeight)
    const w = scale * art.naturalWidth
    const h = scale * art.naturalHeight
    const x = (1080 - w) / 2
    const y = middle - h / 2
    const framed = ['blind', 'lantern', 'party'].includes(input.kind)
    ctx.save()
    ctx.shadowColor = '#20153555'
    ctx.shadowOffsetY = 18
    ctx.shadowBlur = 32
    if (framed) {
      tile(x - 15, y - 15, w + 30, h + 36, 35, ink)
      ctx.shadowColor = 'transparent'
      tile(x - 15, y - 15, w + 30, h + 30, 35, paper)
    }
    ctx.drawImage(art, x, y, w, h)
    ctx.restore()
  } else {
    const h = bottom - top
    if (base) ctx.drawImage(base, 540 - h * .62, bottom - h * .413, h * 1.24, h * .413)
    ctx.drawImage(mascot, 540 - h * .4, top, h * .8, h * .8)
  }
  sparkle(59, middle - 35, 27)
  sparkle(1033, middle + 94, 19)
  sparkle(1011, middle + 57, 9)

  // A wave-shaped paper footer keeps the invitation and QR off the scenery.
  ctx.beginPath()
  ctx.moveTo(0, footer)
  ctx.bezierCurveTo(300, footer - 62, 746, footer + 55, 1080, footer - 18)
  ctx.lineTo(1080, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.strokeStyle = '#ffcc64'
  ctx.lineWidth = 14
  ctx.stroke()
  ctx.fillStyle = paper
  ctx.fill()
  const row = story ? 1485 : (footer + height) / 2
  const left = story ? 225 : 175
  if (qr) {
    const count = qr.getModuleCount()
    const cell = Math.floor((story ? 266 : 228) / (count + 8))
    const side = cell * (count + 8)
    const x = Math.round(left - side / 2), y = Math.round(row - side / 2)
    tile(x - 9, y - 9, side + 18, side + 18, 22, accent + '29')
    ctx.fillStyle = '#fff'
    ctx.fillRect(x, y, side, side)
    ctx.fillStyle = '#101425'
    for (let j = 0; j < count; j++) for (let i = 0; i < count; i++) {
      if (qr.isDark(j, i)) ctx.fillRect(x + (i + 4) * cell, y + (j + 4) * cell, cell, cell)
    }
  } else {
    const size = story ? 267 : 202
    ctx.drawImage(art ? mascot : brand, left - size / 2, row - size / 2, size, size)
  }
  const cx = story ? 667 : 674
  const lineWidth = story ? 555 : 658
  const code = input.code?.trim()
  const ticket = code ? story ? 102 : 72 : 0
  const hostHeight = url ? story ? 64 : 42 : 0
  const caption = fit(ctx, input.caption, body, lineWidth, (story ? 340 : 221) - ticket - hostHeight, story ? 48 : 39)
  const block = caption.lines.length * caption.step
  let y = row - (block + ticket + hostHeight) / 2
  ctx.fillStyle = ink
  caption.lines.forEach((line, i) => ctx.fillText(line, cx, y + caption.step * (i + .5), lineWidth))
  y += block
  if (code) {
    ctx.font = `800 ${story ? 60 : 46}px ${body}`
    const w = Math.min(lineWidth, ctx.measureText(code).width + 80)
    tile(cx - w / 2, y + 10, w, ticket - 6, ticket / 3, accent)
    ctx.fillStyle = 'white'
    ctx.fillText(code, cx, y + ticket / 2 + 10, w - 48)
    y += ticket
  }
  if (url) {
    ctx.font = `800 ${story ? 36 : 28}px ${body}`
    ctx.fillStyle = accent
    ctx.fillText(url.hostname, cx, y + hostHeight / 2 + 9, lineWidth)
  }
  if (story) {
    ctx.fillStyle = accent + '15'
    for (let i = -1; i < 9; i++) {
      ctx.beginPath()
      ctx.arc(60 + i * 148, height, 106, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

/** Compose the selected local artwork into a PNG. The caller owns saving or sharing. */
export async function createSocialPoster(input: SocialPosterInput): Promise<Blob> {
  const { artwork } = input
  const svg = artwork instanceof SVGSVGElement ? artwork : null
  const skin = svg?.dataset.theme
  const theme = skin && Object.hasOwn(themes, skin) ? themes[skin as keyof typeof themes] : sceneFor[input.kind]
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = input.format === 'story' ? 1920 : 1080
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const src = artwork ? URL.createObjectURL(artwork instanceof Blob ? artwork : standalone(artwork)) : null
  try {
    const [bg, mark, cub, image, base] = await Promise.all([
      load(theme.scene), load(logo), load(fox), src ? load(src) : null, src ? null : load(island),
      document.fonts?.ready,
    ])
    draw(ctx, input, theme, bg, mark, cub, image, base)
    const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!png) throw new Error('PNG unavailable')
    return png
  } finally {
    if (src) URL.revokeObjectURL(src)
  }
}
