import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SOLVED_STATE } from './cube'
import { PartyFaces, PartyTarget } from './PartyTarget'
import { applyMoves } from './solver-core'
import { CubeThemeContext } from './themes'

const state = applyMoves(SOLVED_STATE, "U' B R D2 L F")
const tiles = (panel: Element) => Array.from(panel.querySelectorAll('[data-tile]'))
const colors = (panel: Element) => tiles(panel).map(cell => cell.getAttribute('data-color')).join('')

describe('party preview graphics', () => {
  it('shows the same top, front and right sticker order as the playable cube', () => {
    const { container } = render(<PartyTarget state={state} />)
    const panels = Array.from(container.querySelectorAll('[data-panel]'))
    expect(panels.map(p => p.getAttribute('data-panel'))).toEqual(['U', 'F', 'R'])
    expect(panels.map(colors)).toEqual([state.slice(0, 9), state.slice(18, 27), state.slice(9, 18)])
    expect(container.querySelector('use')).toBeNull()
  })

  it('keeps both comparison nets independent and uses the actual color for every icon', () => {
    const { container } = render(
      <CubeThemeContext.Provider value="plush">
        <PartyFaces state={state} /><PartyFaces state={SOLVED_STATE} />
      </CubeThemeContext.Provider>,
    )
    const nets = Array.from(container.querySelectorAll('svg'))
    expect(nets.map(colors)).toEqual([state, SOLVED_STATE])
    for (const net of nets) {
      expect(net.getAttribute('viewBox')).toBe('0 0 1280 960')
      expect(tiles(net)).toHaveLength(54)
      for (const cell of tiles(net)) {
        const id = cell.querySelector('use:last-of-type')!.getAttribute('href')!.slice(1)
        expect(id.endsWith('-art-' + cell.getAttribute('data-color'))).toBe(true)
        expect(net).toContainElement(document.getElementById(id))
      }
    }
  })
})
