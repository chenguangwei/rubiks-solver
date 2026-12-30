import type { PuzzleId } from './puzzles/types'

export type ShareContent = {
  kind: 'cube' | 'blind' | 'lantern' | 'party' | 'trail' | 'puzzle'
  url: string
  title: string
  code?: string
  artwork?: () => SVGSVGElement | Blob | null
  finished?: boolean
  cube?: string
  puzzle?: PuzzleId
}

export type SocialNetwork = 'WhatsApp' | 'Facebook' | 'X' | 'Telegram' | 'LINE'
export type PhotoApp = 'Instagram' | 'TikTok' | 'Snapchat'
export type CardFormat = 'story' | 'square'

// Never put loopback URLs in a post. Relay codes and saved artwork still
// work on a development device, even without public hosting.
export function publicLink(href: string) {
  try {
    const { hostname: host, protocol, username, password } = new URL(href)
    const hostname = host.replace(/\.$/, '')
    if (protocol !== 'https:' || !hostname.includes('.') || username || password ||
      /(^|\.)(localhost|local|test)$|^\[|^(0|127|10)\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\.|^169\.254\./i.test(hostname)) return ''
    return href
  } catch { return '' }
}

export function composeLink(platform: SocialNetwork, caption: string, href: string): string | undefined {
  const url = publicLink(href)
  if (!url) return
  const link = encodeURIComponent(url)
  const message = encodeURIComponent(caption)
  switch (platform) {
    case 'WhatsApp': return 'https://wa.me/?text=' + encodeURIComponent(caption + '\n' + url)
    case 'Facebook': return 'https://www.facebook.com/sharer/sharer.php?u=' + link
    case 'X': return 'https://twitter.com/intent/tweet?url=' + link + '&text=' + message
    case 'Telegram': return 'https://t.me/share/url?url=' + link + '&text=' + message
    case 'LINE': return 'https://social-plugins.line.me/lineit/share?url=' + link
  }
}

export function canSendFile(file: File): boolean {
  try {
    return typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [file] })
  } catch { return false }
}
