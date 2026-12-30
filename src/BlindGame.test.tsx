import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BlindGame } from './BlindGame'
import { blindCode, blindPuzzle, readBlind, ROUNDS, variations, type BlindRun } from './blind'
import { blindLabels } from './blindLabels'
import { saveBlindArt } from './blindSave'
import { FACES } from './cube'
import { partyLabels } from './partyLabels'
import { invertMove } from './puzzles/alg'
import { applyMoves } from './solver-core'
import { SocialButton } from './SocialShare'

vi.mock('./SocialShare', { spy: true })

const ui = blindLabels.en
const party = partyLabels.en
const exit = vi.fn()
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const turn = (move: string) => fireEvent.click(document.querySelector(`.duo-moves [data-move="${move}"]`)!)
const initial: BlindRun = { seed: 357, picks: [], waiting: false }
const address = (run: BlindRun) => '/?mode=blind#blind=' + blindCode(run)
const current = () => readBlind(window.location.hash.slice(7))

function mount(run = initial) {
  window.history.replaceState(null, '', address(run))
  return render(<BlindGame sound={false} reducedMotion onExit={exit} />)
}

afterEach(() => {
  cleanup()
  exit.mockClear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

describe('mystery duo', () => {
  it('offers two distinguishable clues on visible tiles for every route and reaches all 54 target stickers', () => {
    for (let seed = 0; seed < variations; seed++) {
      const { rounds, goal } = blindPuzzle(seed)
      let state = rounds[0].before
      expect(rounds).toHaveLength(ROUNDS)
      for (const round of rounds) {
        expect(round.before).toBe(state)
        expect(new Set(round.clues.map(c => c.color)).size).toBe(2)
        state = applyMoves(state, round.move)
        for (const { color, tile } of round.clues) {
          expect(tile).toBeLessThan(27)
          expect(state[tile]).toBe(color)
          expect(round.miss[tile]).not.toBe(color)
          expect(round.before[tile]).not.toBe(color)
        }
      }
      expect(state).toBe(goal)
    }
  })

  it('round trips every choice history, including leading zeroes and pending clues', () => {
    for (let i = 1; i < 32; i++) {
      const picks = i.toString(2).slice(1).split('').map(Number)
      for (const waiting of picks.length ? [true, false] : [false]) {
        const game = { seed: i === 1 ? 0 : 9999, picks, waiting }
        const code = blindCode(game)
        expect(readBlind(code.toLowerCase())).toEqual(game)
        expect(readBlind('https://example.com' + address(game))).toEqual(game)
        expect(readBlind(code.slice(0, -1) + (code.endsWith('9') ? '0' : '9'))).toBeNull()
      }
    }
    expect(readBlind('S0000-0303')).toBeNull()
    expect(readBlind('S0000-6464')).toBeNull()
    expect(readBlind('not a code')).toBeNull()
  })

  it('switches roles every turn, masks the target during handoff and keeps retrying on the same clue', () => {
    const { container } = mount()
    const { rounds } = blindPuzzle(initial.seed)
    const picks = [0, 1, 1, 0]
    const colors = rounds.map((round, i) => round.clues[picks[i]].color)
    for (const [i, round] of rounds.entries()) {
      const player = i % 2 ? 'A' : 'B'
      const giver = i % 2 ? 'B' : 'A'
      expect(screen.getByRole('heading', { name: giver + ' · ' + ui.pick })).toBeVisible()
      expect(container.querySelectorAll('[data-target]')).toHaveLength(2)
      click(ui.stickers[FACES.indexOf(colors[i])])
      expect(screen.queryByRole('group', { name: '3D cube preview' })).toBeNull()
      const saved = { seed: initial.seed, picks: picks.slice(0, i + 1), waiting: true }
      expect(current()).toEqual(saved)
      expect(screen.getByRole('button', { name: 'Share on social' })).toHaveAttribute('aria-haspopup', 'dialog')
      const handoff = vi.mocked(SocialButton).mock.calls.at(-1)![0]
      expect(handoff).toMatchObject({
        kind: 'blind', title: ui.title, finished: false, code: blindCode(saved), url: location.origin + address(saved),
      })
      expect(handoff.artwork).toBeUndefined()
      click(player + ' · ' + ui.take)
      expect(container.querySelector('[data-target]')).toHaveAttribute('data-target', String(round.clues[picks[i]].tile))
      if (i === 0) {
        turn(invertMove(round.move))
        expect(screen.getByRole('alert')).toHaveTextContent(ui.miss)
        expect(current()).toEqual(saved)
        click(party.undo)
        expect(container.querySelector('[data-guidance]')).toHaveAttribute('data-guidance', round.move)
      }
      turn(round.move)
      expect(current()).toEqual({ ...saved, waiting: false })
      click(i === 3 ? ui.open : ui.lead)
    }
    expect(screen.getByRole('heading', { name: ui.result })).toBeVisible()
    expect([...container.querySelectorAll('[data-star]')].map(el => el.getAttribute('data-star'))).toEqual(colors)
    const code = blindCode({ ...initial, picks })
    expect(container.querySelector('.blind-art')).toHaveTextContent(code)
    const share = vi.mocked(SocialButton).mock.calls.at(-1)![0]
    expect(share).toMatchObject({ kind: 'blind', title: ui.names[0], finished: true, code, url: location.href })
    expect(share.artwork?.()).toBe(container.querySelector('.blind-art'))
    click(ui.replay)
    expect(current()?.picks).toEqual([])
    expect(current()?.seed).not.toBe(initial.seed)
    click(ui.exit)
    expect(exit).toHaveBeenCalledOnce()
  })

  it('accepts a remote clue and restores an identical finished picture by hash without another turn', async () => {
    const { container } = mount()
    const incoming = { seed: 9012, waiting: true, picks: [0, 1] }
    click(ui.join)
    const input = screen.getByRole('textbox', { name: ui.code })
    fireEvent.change(input, { target: { value: 'broken' } })
    click(ui.accept)
    expect(screen.getByRole('alert')).toHaveTextContent(party.bad)
    expect(current()).toEqual(initial)
    fireEvent.change(input, { target: { value: blindCode(incoming) } })
    click(ui.accept)
    click('A · ' + ui.take)
    expect(current()).toEqual(incoming)
    turn(blindPuzzle(incoming.seed).rounds[1].move)
    expect(current()).toEqual({ ...incoming, waiting: false })

    const result = { seed: 1887, waiting: false, picks: [1, 0, 1, 1] }
    act(() => {
      window.history.replaceState(null, '', address(result))
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    const svg = container.querySelector<SVGSVGElement>('.blind-art')!
    expect(svg).toHaveTextContent(blindCode(result))
    const source = new XMLSerializer().serializeToString(svg)
    const parsed = new DOMParser().parseFromString(source, 'image/svg+xml')
    expect(parsed.querySelector('parsererror')).toBeNull()
    expect(parsed.querySelectorAll('[data-star]')).toHaveLength(4)
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    click(ui.link)
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(window.location.origin + address(result)))
  })

  it('exports the illustrated SVG locally as a high resolution PNG and handles failed saves', async () => {
    const run = { seed: 557, waiting: false, picks: [1, 1, 1, 1] }
    const { container } = mount(run)
    const svg = container.querySelector<SVGSVGElement>('.blind-art')!
    const urls = vi.fn().mockReturnValue('blob:preview')
    class BlobURL extends URL {
      static createObjectURL = urls
      static revokeObjectURL = vi.fn()
    }
    vi.stubGlobal('URL', BlobURL)
    vi.stubGlobal('Image', class { decode() { return Promise.resolve() } })
    const drawImage = vi.fn()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D)
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback, type) => callback(new Blob(['test'], { type })))
    let file = ''
    const download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      file = this.download
    })
    click(party.save)
    expect(await screen.findByText(party.saved)).toBeInTheDocument()
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1920, 1920)
    expect(urls.mock.calls[1][0].type).toBe('image/png')
    expect(file).toBe('SolveJoy-' + blindCode(run) + '.png')
    vi.mocked(HTMLCanvasElement.prototype.toBlob).mockImplementationOnce(cb => cb(null))
    await expect(saveBlindArt(svg, blindCode(run))).rejects.toThrow('PNG unavailable')
    expect(download).toHaveBeenCalledOnce()
  })
})
