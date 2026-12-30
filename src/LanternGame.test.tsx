import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { LanternGame } from './LanternGame'
import { festivalCode, lampSave, newFestival, readFestival, rounds } from './lantern'
import { SocialButton } from './SocialShare'

vi.mock('./SocialShare', { spy: true })

const start = () => render(<LanternGame sound={false} reducedMotion onExit={vi.fn()} />)
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard)
  else Reflect.deleteProperty(navigator, 'clipboard')
  localStorage.removeItem(lampSave)
  history.replaceState(null, '', '/')
})

it('restores the position after a mistake, lantern color choice and local handoff', () => {
  start()
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '7' } })
  click('Jade')
  const pick = (move: string) => fireEvent.click(document.querySelector(`[data-move="${move}"]`)!.closest('button')!)
  pick("R'")
  fireEvent.click(screen.getByRole('button', { name: /Undo/ }))
  pick('R')
  expect(readFestival(location.hash)).toMatchObject({ lights: [2], players: 7 })
  expect(localStorage.getItem(lampSave)).toBe(festivalCode(readFestival(location.hash)!))
  click('Player 2 · Join')
  expect(document.querySelector('[data-lamp="0"]')).toHaveTextContent('1')
  expect(screen.getByText(/Player 2 · Sweet centers/)).toBeInTheDocument()
})

it('pairs the latest lantern illustration with its unfinished relay code', () => {
  start()
  click('Jade')
  fireEvent.click(document.querySelector('[data-move="R"]')!.closest('button')!)
  click('View festival')
  const code = festivalCode(readFestival(location.hash)!)
  expect(screen.getByRole('button', { name: 'Share on social' })).toHaveAttribute('aria-haspopup', 'dialog')
  const share = vi.mocked(SocialButton).mock.calls.at(-1)![0]
  expect(share).toMatchObject({
    kind: 'lantern', finished: false, code, url: location.origin + '/?mode=lantern#lantern=' + code,
  })
  const art = screen.getByRole('dialog').querySelector('svg.festival-art')!
  expect(share.artwork?.()).toBe(art)
  expect(art.querySelectorAll('[data-lit="true"]')).toHaveLength(1)
  expect(art).toHaveTextContent('1 / 12')
})

it('accepts a partner’s code, finishes the artwork and loads a new shared position', () => {
  start()
  click('Enter festival code')
  const game = { ...newFestival(4), lights: Array(11).fill(4), step: 2 }
  fireEvent.change(screen.getByRole('textbox'), { target: { value: festivalCode(game) } })
  click('Join game')
  const final = rounds.at(-1)!.moves.at(-1)!
  fireEvent.click(document.querySelector(`[data-move="${final}"]`)!.closest('button')!)
  expect(screen.getByText('All twelve lanterns glow!')).toBeInTheDocument()
  expect(document.querySelectorAll('[data-lit="true"]')).toHaveLength(12)
  expect(document.querySelector('[data-lamp="11"]')).toHaveTextContent('4')
  click('View festival')
  expect(screen.getByRole('dialog')).toHaveTextContent('Player 4')
  act(() => {
    history.replaceState(null, '', '#lantern=' + festivalCode(newFestival(8)))
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByRole('combobox')).toHaveValue('8')
})

it('shares the full artwork and exports a two-times PNG without a real download', async () => {
  const game = { ...newFestival(12), lights: Array.from({ length: 12 }, (_, i) => i % 5) }
  const code = festivalCode(game)
  history.replaceState(null, '', '/?mode=lantern#lantern=' + code)
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  const createObjectURL = vi.fn().mockReturnValueOnce('blob:svg').mockReturnValueOnce('blob:png')
  vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
  vi.stubGlobal('Image', class { decode = vi.fn().mockResolvedValue(undefined) })
  const drawImage = vi.fn()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D)
  const toBlob = vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, callback) {
    expect([this.width, this.height]).toEqual([2400, 1312])
    callback(new Blob([], { type: 'image/png' }))
  })
  const download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  start()
  expect(document.querySelector('[data-lamp="11"]')).toHaveTextContent('12')
  expect(document.querySelector('.festival-winner svg')).toHaveTextContent(code)
  click('Save artwork')
  await waitFor(() => expect(download).toHaveBeenCalledOnce())
  expect(drawImage).toHaveBeenCalledOnce()
  expect(toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/png')
  click('Share festival')
  const share = vi.mocked(SocialButton).mock.calls.at(-1)![0]
  expect(share).toMatchObject({ kind: 'lantern', title: 'Lantern festival', code, finished: true, url: location.href })
  expect(share.artwork?.()).toBe(screen.getByRole('dialog').querySelector('svg.festival-art'))
  click('Copy link')
  expect(writeText).toHaveBeenCalledWith(location.origin + '/?mode=lantern#lantern=' + code)
  expect(await screen.findByText('Copied')).toBeInTheDocument()
})
