import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { SocialButton } from './SocialShare'
import { socialCopy } from './socialCopy'
import { createSocialPoster } from './socialPoster'

vi.mock('./socialPoster', () => ({ createSocialPoster: vi.fn() }))

const ui = socialCopy.en
const title = '星空 + Moon & Sun #2'
const code = 'S0357-4448'
const publicUrl = 'https://example.com/?mode=blind&lang=en#blind=' + code
const summary = [title + ' · SolveJoy', ui.finish, code].join('\n')
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(button(name))
const preview = () => screen.findByRole('img', { name: title })
const poster = vi.mocked(createSocialPoster)
const share = vi.fn<(data: ShareData) => Promise<void>>()
const canShare = vi.fn<(data: ShareData) => boolean>()
const writeText = vi.fn<(text: string) => Promise<void>>()
const createURL = vi.fn<(blob: Blob) => string>()
const revokeURL = vi.fn()

beforeEach(() => {
  poster.mockImplementation(async ({ format }) => new Blob([format], { type: 'image/png' }))
  createURL.mockImplementation(() => 'blob:poster-' + createURL.mock.calls.length)
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = createURL
    static revokeObjectURL = revokeURL
  })
  canShare.mockReturnValue(false)
  share.mockResolvedValue(undefined)
  writeText.mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { share, canShare, clipboard: { writeText } })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.resetAllMocks()
  vi.unstubAllGlobals()
})

async function openPanel(url = publicUrl) {
  render(<SocialButton title={title} kind="blind" finished code={code} url={url} />)
  expect(screen.queryByRole('dialog')).toBeNull()
  click('Share on social')
  return screen.findByRole('dialog', { name: 'Share card' })
}

it('opens the share panel, closes it with the close button or cancel and releases each preview', async () => {
  const panel = await openPanel()
  expect(panel).toHaveAttribute('open')
  const first = await preview()
  click('Close')
  expect(panel).not.toBeInTheDocument()
  expect(revokeURL).toHaveBeenCalledWith(first.getAttribute('src'))
  click('Share on social')
  await preview()
  fireEvent(screen.getByRole('dialog'), new Event('cancel'))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(revokeURL).toHaveBeenCalledTimes(2)
})

it('disables the old export while switching sizes and downloads only the new square PNG', async () => {
  await openPanel()
  const story = await preview()
  expect(poster).toHaveBeenCalledWith(expect.objectContaining({ format: 'story', caption: ui.finish, title, code, url: publicUrl }))
  expect(button(/9:16/)).toHaveAttribute('aria-pressed', 'true')
  click(/1:1/)
  expect(button(ui.save)).toBeDisabled()
  expect(button('Snapchat')).toBeDisabled()
  expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href')
  expect(revokeURL).toHaveBeenCalledWith(story.getAttribute('src'))
  await preview()
  expect(poster).toHaveBeenLastCalledWith(expect.objectContaining({ format: 'square' }))
  expect(button('Snapchat')).toBeEnabled()
  expect(button(/1:1/)).toHaveAttribute('aria-pressed', 'true')

  const downloads: HTMLAnchorElement[] = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    downloads.push(this)
  })
  vi.useFakeTimers()
  click(ui.save)
  const file = createURL.mock.calls.at(-1)![0]
  expect(file).toBeInstanceOf(File)
  expect(file).toMatchObject({ type: 'image/png', name: 'SolveJoy-' + code + '-square.png', size: 'square'.length })
  expect(downloads).toHaveLength(1)
  expect(downloads[0].download).toBe((file as File).name)
  expect(downloads[0].href).toBe(createURL.mock.results.at(-1)?.value)
  act(() => vi.advanceTimersByTime(30000))
  expect(revokeURL).toHaveBeenCalledWith(downloads[0].href)
})

it('sends a supported file from a user gesture, tolerates cancellation and can retry', async () => {
  canShare.mockReturnValue(true)
  share.mockRejectedValueOnce(new DOMException('User cancelled', 'AbortError'))
  await openPanel()
  await preview()
  expect(share).not.toHaveBeenCalled()
  const file = canShare.mock.calls.at(-1)![0].files![0]
  expect(file).toMatchObject({ type: 'image/png', name: 'SolveJoy-' + code + '-story.png' })
  click('Instagram')
  expect(share).toHaveBeenCalledWith({ files: [file] })
  await waitFor(() => expect(button(ui.send)).toBeEnabled())
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getByText(ui.choose.replace('{app}', 'Instagram'))).toBeVisible()
  click(ui.send)
  expect(share).toHaveBeenCalledTimes(2)
  await waitFor(() => expect(button(ui.send)).toBeEnabled())
  share.mockRejectedValueOnce(new Error('Share unavailable'))
  click(ui.native)
  expect(share).toHaveBeenLastCalledWith({ title, text: summary, url: publicUrl })
  expect(await screen.findByRole('alert')).toHaveTextContent(ui.error)
  expect(button(ui.save)).toBeEnabled()
})

it.each(['missing', 'unsupported', 'throws'])('provides upload guidance and a copyable caption when file sharing is %s', async state => {
  if (state === 'missing') vi.stubGlobal('navigator', { clipboard: { writeText } })
  if (state === 'throws') canShare.mockImplementation(() => { throw new Error('Not supported') })
  await openPanel()
  await preview()
  expect(screen.queryByRole('button', { name: ui.send })).toBeNull()
  expect(button(ui.save)).toBeEnabled()
  click('TikTok')
  expect(screen.getByText(ui.upload.replace('{app}', 'TikTok'))).toBeVisible()
  expect(share).not.toHaveBeenCalled()
  click(ui.caption)
  expect(writeText).toHaveBeenCalledWith(summary + '\n' + publicUrl)
  expect(await screen.findByRole('button', { name: 'Copied' })).toBeEnabled()
})

it('keeps both link and caption selectable when poster generation and clipboard access fail', async () => {
  poster.mockRejectedValueOnce(new Error('No canvas'))
  writeText.mockRejectedValue(new Error('Permission denied'))
  await openPanel()
  expect(await screen.findByRole('alert')).toHaveTextContent(ui.failed)
  expect(button(ui.save)).toBeDisabled()
  expect(button('TikTok')).toBeDisabled()
  click('Copy link')
  const manual = await screen.findByRole('textbox', { name: ui.help })
  expect(manual).toHaveAttribute('readonly')
  expect(manual).toHaveValue(publicUrl)
  click(ui.caption)
  await waitFor(() => expect(manual).toHaveValue(summary + '\n' + publicUrl))
})

it('encodes the title, caption and full hash URL exactly once for each public sharing destination', async () => {
  await openPanel()
  await preview()
  const destinations = [
    ['WhatsApp', 'https://wa.me/', { text: summary + '\n' + publicUrl }],
    ['Facebook', 'https://www.facebook.com/sharer/sharer.php', { u: publicUrl }],
    ['X', 'https://twitter.com/intent/tweet', { url: publicUrl, text: summary }],
    ['Telegram', 'https://t.me/share/url', { url: publicUrl, text: summary }],
    ['LINE', 'https://social-plugins.line.me/lineit/share', { url: publicUrl }],
  ] as const
  for (const [name, endpoint, params] of destinations) {
    const link = screen.getByRole('link', { name })
    const target = new URL(link.getAttribute('href')!)
    expect(target.origin + target.pathname).toBe(endpoint)
    expect(target.hash).toBe('')
    expect(Object.fromEntries(target.searchParams)).toEqual(params)
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
  }
  expect(share).not.toHaveBeenCalled()
})

it.each(['localhost', '127.0.0.1', '[::1]'])('omits %s from external links, the poster and the caption', async host => {
  const local = 'https://' + host + ':5173/?mode=blind#blind=' + code
  await openPanel(local)
  await preview()
  expect(screen.getByText(ui.local)).toBeVisible()
  expect(poster).toHaveBeenCalledWith(expect.objectContaining({ url: '', code }))
  expect(screen.queryByRole('button', { name: ui.native })).toBeNull()
  for (const link of screen.queryAllByRole('link')) expect(link.getAttribute('href')).toBe(local)
  click(ui.caption)
  expect(writeText).toHaveBeenCalledWith(summary)
  expect(await screen.findByRole('button', { name: 'Copied' })).toBeEnabled()
  expect(share).not.toHaveBeenCalled()
})
