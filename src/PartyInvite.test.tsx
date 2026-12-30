import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PartyInvite } from './PartyInvite'
import { encodeRelay, patterns, type Relay } from './party'
import { createPartyCard, savePartyCard } from './partyCard'
import { SocialButton } from './SocialShare'
import { createSocialPoster } from './socialPoster'

vi.mock('./partyCard', () => ({ createPartyCard: vi.fn(), savePartyCard: vi.fn() }))
vi.mock('./SocialShare', { spy: true })
vi.mock('./socialPoster', () => ({ createSocialPoster: vi.fn() }))

const game: Relay = { theme: 'ocean', players: 3, level: 5, moves: ['R', 'U', "F'", "U'"] }
const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
const writeText = vi.fn()
beforeEach(() => {
  vi.mocked(createSocialPoster).mockResolvedValue(new Blob())
})
function show(mode: 'invite' | 'pass' | 'join', round = game) {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  const close = vi.fn()
  const join = vi.fn()
  render(<PartyInvite game={round} mode={mode} close={close} join={join} />)
  return { close, join }
}
afterEach(() => {
  cleanup()
  vi.resetAllMocks()
  vi.unstubAllGlobals()
  if (original) Object.defineProperty(navigator, 'clipboard', original)
  else Reflect.deleteProperty(navigator, 'clipboard')
})
function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

it('passes control to the next player or copies their current progress', async () => {
  const { close } = show('pass')
  const code = encodeRelay(game)
  expect(screen.getByRole('button', { name: 'Share on social' })).toHaveAttribute('aria-haspopup', 'dialog')
  expect(vi.mocked(SocialButton).mock.calls.at(-1)?.[0]).toMatchObject({
    kind: 'party', finished: false, cube: patterns[game.level].goal, code, url: location.origin + '/?mode=party#play=' + code,
  })
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Player 2 · Join')
  expect(screen.getByRole('button', { name: 'Take over on this device' })).toHaveFocus()
  click('Copy code')
  expect(writeText).toHaveBeenCalledWith(encodeRelay(game))
  expect(await screen.findByText('Copied')).toBeInTheDocument()
  click('Take over on this device')
  expect(close).toHaveBeenCalledTimes(1)
})

it('keeps the current relay open when dismissing the nested share dialog', async () => {
  const { close } = show('pass')
  click('Share on social')
  const panel = await screen.findByRole('dialog', { name: 'Share card' })
  fireEvent(panel, new Event('cancel', { bubbles: true }))
  expect(close).not.toHaveBeenCalled()
  expect(panel).not.toBeInTheDocument()
  expect(screen.getByRole('dialog')).toHaveAccessibleName('Player 2 · Join')
})

it('shares the generated result card alongside the code for a fresh challenge', async () => {
  const blob = new Blob(['card'], { type: 'image/png' })
  vi.mocked(createPartyCard).mockResolvedValueOnce({ blob, filename: 'card.png' })
  vi.stubGlobal('Image', class { decode() { return Promise.resolve() } })
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = () => 'blob:card'
    static revokeObjectURL = vi.fn()
  })
  show('invite', { ...game, moves: patterns[game.level].moves })
  await screen.findByRole('img', { name: /Checkerboard/ })
  const code = encodeRelay({ ...game, moves: [] })
  const share = vi.mocked(SocialButton).mock.calls.at(-1)![0]
  expect(share).toMatchObject({
    kind: 'party', finished: true, title: 'Checkerboard', code, url: location.origin + '/?mode=party#play=' + code,
  })
  expect(share.artwork?.()).toBe(blob)
  expect(share.cube).toBeUndefined()
  expect(createPartyCard).toHaveBeenCalledOnce()
})

it('offers a fresh challenge on completion but keeps the original result on the card', async () => {
  const completed = { ...game, moves: patterns[5].moves }
  const code = encodeRelay({ ...game, moves: [] })
  show('invite', completed)
  expect(screen.getByText(code)).toBeInTheDocument()
  expect(screen.getByText(/Local links only work here/)).toBeInTheDocument()
  click('Copy link')
  expect(writeText).toHaveBeenCalledWith(window.location.origin + '/?mode=party#play=' + code)
  await screen.findByText('Copied')
  click('Save card')
  expect(await screen.findByText('Card ready')).toBeInTheDocument()
  expect(savePartyCard).toHaveBeenCalledWith(completed, 'en')
})

it('offers manual selection on clipboard failure and reports image errors', async () => {
  writeText.mockRejectedValueOnce(new Error('Clipboard blocked'))
  vi.mocked(savePartyCard).mockRejectedValueOnce(new Error('Canvas unavailable'))
  show('invite')
  click('Copy link')
  const manual = await screen.findByRole('textbox')
  expect(manual).toHaveValue(window.location.origin + '/?mode=party#play=' + encodeRelay(game))
  click('Save card')
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not save')
})

it('leaves a failed attempt intact for a partner to undo', () => {
  const missed = { ...game, moves: ['R', "R'", 'U', "U'", 'F', "F'"] }
  show('pass', missed)
  expect(screen.getByRole('button', { name: 'Copy code' })).toHaveAccessibleDescription(encodeRelay(missed))
})

it.each([encodeRelay(game).toLowerCase(), 'https://example.com/rubiks-solver/?mode=party#play=' + encodeRelay(game), 'https://example.com/?mode=party#play=' + encodeRelay(game)])(
  'validates and previews the typed invitation before accepting %s', async entry => {
    const { join } = show('join')
    const input = screen.getByRole('textbox', { name: 'Relay code' })
    expect(input).toHaveFocus()
    fireEvent.change(input, { target: { value: '0O0' } })
    click('Join game')
    expect(screen.getByRole('alert')).toHaveTextContent('Check the relay code')
    expect(join).not.toHaveBeenCalled()
    fireEvent.change(input, { target: { value: entry } })
    expect(screen.getByText('Checkerboard')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(join).not.toHaveBeenCalled()
    click('Join game')
    await waitFor(() => expect(join).toHaveBeenCalledWith(game))
  },
)
