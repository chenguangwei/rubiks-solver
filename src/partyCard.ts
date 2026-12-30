import { createElement } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { PlayCube } from './PlayCube'
import type { Language } from './i18n'
import { encodeRelay, invitationFor, partyState, patterns, type Relay } from './party'
import { partyLabels } from './partyLabels'
import { cubeThemes, type CubeTheme } from './themes'
import logo from './art/logo.svg'
import sky from './art/sky.webp'
import lunar from './art/lunar.webp'
import plush from './art/plush.webp'
import ocean from './art/ocean.webp'
import cosmos from './art/cosmos.webp'

const scenes: Record<CubeTheme, [string, string, string]> = {
  classic: [sky, '#135453', '#088768'],
  lunar: [lunar, '#701631', '#bd2939'],
  plush: [plush, '#63344c', '#b5386b'],
  ocean: [ocean, '#073d68', '#026c9e'],
  cosmos: [cosmos, '#312160', '#6335af'],
}

async function load(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

// Render a fresh, stationary target detached from the page so a player's
// current camera angle, hint arrow or mid-turn frame cannot get in the PNG.
async function goalImage(goal: string, theme: CubeTheme) {
  const host = document.createElement('div')
  const root = createRoot(host)
  let url: string | undefined
  try {
    flushSync(() => root.render(createElement(PlayCube, {
      theme, state: goal, reducedMotion: true, resetKey: 0,
    })))
    const svg = host.querySelector('svg')!
    svg.setAttribute('width', '1040')
    svg.setAttribute('height', '1040')
    const xml = new XMLSerializer().serializeToString(svg)
    url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }))
    return await load(url)
  } finally {
    root.unmount()
    if (url) URL.revokeObjectURL(url)
  }
}

const width = 1536
const height = 1024
const paper = '#fffcef'
const font = '"Fredoka Variable", "PingFang SC", "Hiragino Sans", system-ui, sans-serif'

export async function createPartyCard(relay: Relay, language: Language) {
  const code = encodeRelay(invitationFor(relay))
  const { level, theme, players } = relay
  const pattern = patterns[level]
  const total = pattern.moves.length
  const played = relay.moves.length
  const copy = partyLabels[language]
  const status = !played ? copy.picture : partyState(relay) === pattern.goal
    ? players > 1 ? copy.teamWin : copy.done
    : copy.pass
  const [background, ink, accent] = scenes[theme]
  const [scene, mark, cube] = await Promise.all([
    load(background), load(logo), goalImage(pattern.goal, theme), document.fonts?.ready,
  ])
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  const text = (label: string, x: number, y: number, size: number, color: string, max: number, outline = 0) => {
    ctx.font = `700 ${size}px ${font}`
    if (outline) {
      ctx.lineWidth = outline
      ctx.strokeStyle = paper
      ctx.strokeText(label, x, y, max)
    }
    ctx.fillStyle = color
    ctx.fillText(label, x, y, max)
  }
  const tile = (x: number, y: number, w: number, h: number, r: number, color: string) => {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fillStyle = color
    ctx.fill()
  }

  // Let the scenery run to both edges without stretching its characters.
  const w = 748 * scene.naturalWidth / scene.naturalHeight
  ctx.drawImage(scene, (width - w) / 2, 0, w, 748)
  ctx.drawImage(mark, 626, 27, 53, 56)
  text('SolveJoy', 802, 58, 43, ink, 238, 9)
  text(copy.levels[level], 768, 135, 74, ink, 1010, 16)
  ctx.save()
  ctx.translate(768, 676)
  ctx.scale(1, .12)
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 240)
  shadow.addColorStop(0, '#3013365c')
  shadow.addColorStop(1, '#30133600')
  ctx.fillStyle = shadow
  ctx.fillRect(-240, -240, 480, 480)
  ctx.restore()
  ctx.drawImage(cube, 508, 178, 520, 520)

  // A perforated ticket keeps the relay code readable on every theme.
  tile(0, 724, width, height - 724, 0, paper)
  ctx.strokeStyle = ink + '42'
  ctx.lineWidth = 3
  ctx.setLineDash([10, 10])
  ctx.beginPath()
  ctx.moveTo(0, 744)
  ctx.lineTo(width, 744)
  ctx.moveTo(705, 798)
  ctx.lineTo(705, 990)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.font = `700 39px ${font}`
  const badge = Math.min(880, ctx.measureText(status).width + 102)
  tile(768 - badge / 2 - 6, 689, badge + 12, 92, 46, paper)
  tile(768 - badge / 2, 695, badge, 80, 40, accent)
  text(status, 768, 736, 39, '#fff', badge - 58)
  const playerText = players === 1 ? copy.solo : `${players} ${copy.people}`
  text(`${copy.skins[cubeThemes.indexOf(theme)]}  ·  ${playerText}`, 355, 839, 46, ink, 578)
  const segment = 355 / total
  for (let i = 0; i < total; i++) {
    tile(87 + i * segment, 914, segment - 10, 26, 13, i < played ? accent : ink + '21')
  }
  text(`${played} / ${total}`, 542, 927, 54, accent, 165)
  text(copy.code, 1120, 823, 38, accent, 666)
  const pitch = 99
  Array.from(code).forEach((char, i) => {
    const x = 1120 + (i - (code.length - 1) / 2) * pitch
    tile(x - 43, 873, 86, 104, 20, ink + '35')
    tile(x - 43, 866, 86, 104, 20, ink)
    text(char, x, 922, 75, '#fff', 76)
  })

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Unable to export PNG')
  return { blob, filename: `SolveJoy-${pattern.id}-${code}.png` }
}

export async function savePartyCard(relay: Relay, language: Language) {
  const { blob, filename } = await createPartyCard(relay, language)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
