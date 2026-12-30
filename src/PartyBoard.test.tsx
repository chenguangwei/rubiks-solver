import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SOLVED_STATE } from './cube'
import { PartyBoard } from './PartyBoard'
import { encodeRelay, partyState, patterns, type Relay } from './party'
import { partyLabels } from './partyLabels'
import { applyMoves } from './solver-core'
import { CubeThemeContext, NotationContext } from './themes'

const ui = partyLabels.en
const button = (name: string) => screen.getByRole('button', { name })
const click = (name: string) => fireEvent.click(button(name))
const preview = () => screen.getByRole('group', { name: '3D cube preview' })

function mount(initial: Partial<Relay> = {}) {
  const update = vi.fn<(next: Relay) => void>()
  function Game() {
    const [game, setGame] = useState<Relay>({ level: 0, theme: 'classic', moves: [], players: 1, ...initial })
    return (
      <CubeThemeContext value={game.theme}>
        <NotationContext value="dual">
          <PartyBoard game={game} update={next => {
            update(next)
            setGame(next)
          }} reducedMotion sound={false} />
        </NotationContext>
      </CubeThemeContext>
    )
  }
  render(<Game />)
  return update
}

// The themed SVG exposes the actual color of every visible sticker, even
// when the camera pivots to reveal a rear or bottom face in a recipe.
function expectPreview(state: string) {
  const visible = preview().querySelectorAll('[data-index]')
  expect(visible).toHaveLength(27)
  for (const tile of visible) {
    const i = Number(tile.getAttribute('data-index'))
    expect(tile.querySelector('[data-art]')).toHaveAttribute('data-art', state[i])
  }
}

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('pattern party', () => {
  it('lets a solo player undo a wrong turn, earn a pattern and advance with a fresh budget', () => {
    const update = mount()
    expect(button(ui.undo)).toBeDisabled()
    click("Right layer down 90° · R'")
    expect(screen.getByRole('alert')).toHaveTextContent(ui.stuck)
    expect(localStorage.getItem('rubiks-solver:album:stripes')).toBeNull()
    click(ui.undo)
    expect(update).toHaveBeenLastCalledWith(expect.objectContaining({ level: 0, moves: [] }))
    expect(preview().querySelector('[data-guidance]')).toHaveAttribute('data-guidance', 'R')
    click('Right layer up 90° · R')
    expect(screen.getByRole('heading', { name: ui.done })).toBeVisible()
    expect(localStorage.getItem('rubiks-solver:album:stripes')).toBe('won')
    click(ui.next)
    expect(update).toHaveBeenLastCalledWith({ level: 1, players: 1, theme: 'classic', moves: [] })
    expect(screen.getByRole('heading', { name: ui.levels[1] })).toBeVisible()
    expect(screen.getByText('Left 2 moves')).toBeVisible()
    expect(within(screen.getByRole('region', { name: ui.album })).getByText('1 / 6')).toBeVisible()
  })

  it('builds a pattern from solved on a separate cube and restores an unfinished game on close', () => {
    const game: Relay = { level: 1, theme: 'plush', moves: ['U'], players: 1 }
    const update = mount(game)
    const pattern = patterns[game.level]
    expectPreview(partyState(game))
    click(ui.compare)
    click(ui.recipe)
    expectPreview(SOLVED_STATE)
    expect(button('Prev')).toBeDisabled()
    click('Next')
    expectPreview(applyMoves(SOLVED_STATE, pattern.formula[0]))
    click('Prev')
    expectPreview(SOLVED_STATE)
    for (const move of pattern.formula) {
      expect(preview().querySelector('[data-guidance]')).toHaveAttribute('data-guidance', move)
      click('Next')
    }
    expectPreview(pattern.goal)
    expect(screen.getByText(ui.done)).toBeVisible()
    expect(localStorage.getItem('rubiks-solver:album:spots')).toBeNull()
    click('Close')
    expect(update).not.toHaveBeenCalled()
    expectPreview(partyState(game))
    expect(screen.getByText(/^Left 1 moves?$/)).toBeVisible()
    click("Right layer down 90° · R'")
    expect(screen.getByRole('heading', { name: ui.done })).toBeVisible()
  })

  it('pauses a demonstration, resumes to the goal and never awards it as a win', () => {
    vi.useFakeTimers()
    try {
      const update = mount({ theme: 'lunar' })
      click(ui.recipe)
      click('Play')
      act(() => vi.advanceTimersByTime(1900))
      click('Pause')
      act(() => vi.advanceTimersByTime(4000))
      expectPreview(applyMoves(SOLVED_STATE, patterns[0].formula[0]))
      click('Play')
      act(() => vi.advanceTimersByTime(1900))
      expectPreview(patterns[0].goal)
      expect(update).not.toHaveBeenCalled()
      expect(localStorage.getItem('rubiks-solver:album:stripes')).toBeNull()
      click('Close')
      expectPreview(patterns[0].start)
    } finally {
      vi.useRealTimers()
    }
  })

  it('hands off the first turn to the second player, then celebrates instead of passing again', () => {
    const update = mount()
    click(ui.relay)
    expect(screen.getByText('Player 1')).toBeVisible()
    click('Top layer left 90° · U')
    const handoff = within(screen.getByRole('dialog', { name: 'Player 2 · Join' }))
    const game: Relay = { level: 1, players: 2, theme: 'classic', moves: ['U'] }
    expect(handoff.getByRole('button', { name: ui.copy })).toHaveAccessibleDescription(encodeRelay(game))
    fireEvent.click(handoff.getByRole('button', { name: ui.hand }))
    expect(screen.getByText('Player 2')).toBeVisible()
    click("Right layer down 90° · R'")
    expect(update).toHaveBeenLastCalledWith({ ...game, moves: ['U', "R'"] })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('heading', { name: ui.teamWin })).toBeVisible()
  })

  it('reskins the live cube without changing the position or turn count', () => {
    const game: Relay = { level: 1, theme: 'classic', moves: ['U'], players: 1 }
    const update = mount(game)
    expect(preview()).toHaveAttribute('data-theme', 'classic')
    click('Reef')
    expect(button('Reef')).toHaveAttribute('aria-pressed', 'true')
    expect(button('Sky')).toHaveAttribute('aria-pressed', 'false')
    expect(preview()).toHaveAttribute('data-theme', 'ocean')
    expectPreview(partyState(game))
    expect(update).toHaveBeenLastCalledWith({ ...game, theme: 'ocean' })
    expect(localStorage.getItem('rubiks-solver:party-skin')).toBe('ocean')
  })

  it('keeps the current game until a valid relay code is accepted and resumes at the correct player', () => {
    const update = mount()
    const incoming: Relay = { level: 2, players: 3, theme: 'cosmos', moves: ['F', 'R2'] }
    click(ui.lobby)
    const join = within(screen.getByRole('dialog', { name: ui.join }))
    const input = join.getByRole('textbox', { name: ui.code })
    fireEvent.change(input, { target: { value: '0O0' } })
    click(ui.enter)
    expect(join.getByRole('alert')).toHaveTextContent(ui.bad)
    fireEvent.change(input, { target: { value: encodeRelay(incoming) } })
    expect(join.getByText(ui.levels[2])).toBeVisible()
    expect(update).not.toHaveBeenCalled()
    click(ui.enter)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(update).toHaveBeenCalledWith(incoming)
    expect(screen.getByText('Player 3')).toBeVisible()
    expect(button('Space')).toHaveAttribute('aria-pressed', 'true')
    expectPreview(partyState(incoming))
    click("Top layer right 90° · U'")
    expectPreview(patterns[2].goal)
    expect(screen.getByRole('heading', { name: ui.teamWin })).toBeVisible()
  })
})
