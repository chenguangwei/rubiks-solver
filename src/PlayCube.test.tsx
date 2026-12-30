import { act, fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CENTER_INDICES, FACES, SOLVED_STATE } from './cube'
import { PlayCube } from './PlayCube'
import { StickerIcon } from './StickerArt'
import { applyMoves } from './solver-core'
import { CubeThemeContext, cubeThemes } from './themes'

const initial = { state: SOLVED_STATE, resetKey: 0, reducedMotion: false }

describe('PlayCube', () => {
  it('lets a novice tap the marked edge to follow its arrow without changing other face taps', () => {
    const onMove = vi.fn()
    const { container } = render(<PlayCube {...initial} swipeTurns onMove={onMove}
      targetStickers={[23]} tapTargetMove="R" guidanceMove="R" />)
    const svg = container.querySelector('svg')!
    for (const tile of [23, 22]) {
      fireEvent.pointerDown(svg.querySelector(`[data-index="${tile}"] path`)!, { pointerId: 3 })
      fireEvent.pointerUp(svg, { pointerId: 3 })
    }
    expect(onMove.mock.calls).toEqual([['R'], ['F']])
  })

  it('pairs each color with a unique flat icon and non-mirrored projected artwork in every theme', () => {
    const { container, rerender } = render(<PlayCube {...initial} />)
    expect(container.querySelector('[data-art]')).toBeNull()
    const designs = new Set<string>()
    for (const theme of cubeThemes.slice(1)) {
      for (const face of FACES) {
        rerender(<StickerIcon theme={theme} face={face} />)
        const drawing = container.querySelector('svg')!.innerHTML
        expect(drawing).toContain('<path')
        designs.add(drawing)
      }
      rerender(<CubeThemeContext.Provider value={theme}><PlayCube {...initial} /></CubeThemeContext.Provider>)
      expect(container.querySelector('svg')).toHaveAttribute('data-theme', theme)
      expect(container.querySelectorAll('[data-art]')).toHaveLength(27)
      for (const group of container.querySelectorAll('[data-art]')) {
        const [a, b, c, d] = group.getAttribute('transform')!.slice(7, -1).split(' ').map(Number)
        expect(a * d - b * c).toBeGreaterThan(0)
        const href = group.querySelector('use:last-child')!.getAttribute('href')!
        expect(href.endsWith('-art-' + group.getAttribute('data-art'))).toBe(true)
        expect(document.getElementById(href.slice(1))).toBeInTheDocument()
      }
    }
    expect(designs.size).toBe(24)
    rerender(<CubeThemeContext.Provider value="plush"><PlayCube {...initial} theme="classic" /></CubeThemeContext.Provider>)
    expect(container.querySelector('[data-art]')).toBeNull()
  })

  it('moves themed stickers with their layer and keeps targets and arrows above the artwork', () => {
    const cube = { ...initial, theme: 'ocean' as const, guidanceMove: 'R', targetStickers: [23] }
    const { container, rerender } = render(<PlayCube {...cube} />)
    const active = () => container.querySelector('[data-index="23"] [data-art]')!
    const matrix = active().getAttribute('transform')
    expect(active().parentElement!.lastElementChild).toHaveAttribute('data-target', '23')
    expect(container.querySelector('svg')!.lastElementChild).toHaveAttribute('data-guidance', 'R')
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
    try {
      rerender(<PlayCube {...cube} state={applyMoves(SOLVED_STATE, 'R')} />)
      const now = performance.now()
      act(() => raf.mock.lastCall![0](now + 150))
      expect(active()).toHaveAttribute('data-art', 'F')
      expect(active().getAttribute('transform')).not.toBe(matrix)
      act(() => raf.mock.lastCall![0](now + 500))
      expect(container.querySelectorAll('[data-face="U"] [data-art="F"]')).toHaveLength(3)
      expect(active()).toHaveAttribute('data-art', 'D')
    } finally {
      raf.mockRestore()
    }
  })

  it('previews and commits U, R, F swipes in both directions and leaves non-turnable drags for orbit', () => {
    const onMove = vi.fn()
    const { container } = render(<PlayCube {...initial} swipeTurns onMove={onMove} reducedMotion />)
    const svg = container.querySelector('svg')!
    vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 400))
    function drag(tile: number, dx: number, dy: number) {
      const start = svg.querySelector(`[data-index="${tile}"] path`)!
      fireEvent.pointerDown(start, { pointerId: 1, clientX: 100, clientY: 100 })
      fireEvent.pointerMove(svg, { pointerId: 1, clientX: 100 + dx, clientY: 100 + dy })
    }
    const moves = [[19, -45, 0, 'U'], [23, 0, -45, 'R'], [12, 0, 45, 'F']] as const
    for (const [tile, dx, dy, face] of moves) {
      for (const direction of [1, -1]) {
        drag(tile, dx * direction, dy * direction)
        const move = face + (direction === 1 ? '' : "'")
        expect(svg.querySelector('[data-guidance]')).toHaveAttribute('data-guidance', move)
        fireEvent.pointerUp(svg, { pointerId: 1 })
        expect(onMove).toHaveBeenLastCalledWith(move)
        expect(svg.querySelector('[data-guidance]')).toBeNull()
      }
    }
    drag(23, 0, 40)
    fireEvent.pointerCancel(svg, { pointerId: 1 })
    drag(23, 8, 0)
    fireEvent.pointerUp(svg, { pointerId: 1 })
    drag(22, 170, 0)
    fireEvent.pointerUp(svg, { pointerId: 1 })
    expect(svg.querySelectorAll('[data-face="L"]')).toHaveLength(9)
    expect(onMove).toHaveBeenCalledTimes(6)
  })

  it('projects clockwise and inverse arrows on all six faces and labels half turns', () => {
    const { container, rerender } = render(<PlayCube {...initial} />)
    expect(container.querySelector('[data-guidance]')).toBeNull()
    for (const face of FACES) {
      for (const suffix of ['', "'", '2']) {
        const raw = face + suffix
        rerender(<PlayCube {...initial} guidanceMove={raw} targetStickers={[CENTER_INDICES[face]]} reducedMotion />)
        const arrow = container.querySelector('[data-guidance]')!
        expect(arrow).toHaveAttribute('data-guidance', raw)
        expect(arrow).toHaveAttribute('pointer-events', 'none')
        expect(arrow.textContent).toBe(suffix === '2' ? '×2' : '')
        expect(container.querySelectorAll(`[data-face="${face}"]`)).toHaveLength(9)
        expect(container.querySelectorAll(`[data-face="${face}"] [data-target]`)).toHaveLength(1)
        const d = arrow.querySelector('path')!.getAttribute('d')!
        const arc = d.split('M')[1].split('L').map(point => point.split(',').map(Number))
        const [x0, y0] = arc[0]
        const [x1, y1] = arc[Math.floor(arc.length / 2)]
        const [x2, y2] = arc.at(-1)!
        // +Y points down in SVG, so clockwise bends have a positive cross product.
        const direction = suffix === "'" ? -1 : 1
        expect(Math.sign((x1 - x0) * (y2 - y1) - (x2 - x1) * (y1 - y0))).toBe(direction)
        if (face === 'R') expect(Math.sign(y2 - y0)).toBe(-direction)
        if (face === 'U') expect(Math.sign(x2 - x0)).toBe(-direction)
        if (face === 'D') expect(Math.sign(x2 - x0)).toBe(direction)
        if (face === 'L') expect(Math.sign(y2 - y0)).toBe(direction)
      }
    }
  })

  it('keeps the previous target on the moving layer, then pans to the new instruction', () => {
    const { container, rerender } = render(<PlayCube {...initial} guidanceMove="R" targetStickers={[23]} />)
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
    const markPath = () => container.querySelector('[data-target="23"] path')?.getAttribute('d')
    const original = markPath()
    expect(original).toBeTruthy()
    try {
      rerender(<PlayCube {...initial} state={applyMoves(SOLVED_STATE, 'R')} guidanceMove="D'" targetStickers={[31]} />)
      const time = performance.now()
      act(() => raf.mock.lastCall![0](time + 120))
      expect(markPath()).toBeTruthy()
      expect(markPath()).not.toBe(original)
      expect(container.querySelector('[data-guidance]')).toBeNull()
      act(() => raf.mock.lastCall![0](time + 400))
      expect(markPath()).toBeUndefined()
      expect(container.querySelector('[data-face="D"]')).toBeNull()
      const afterTurn = container.querySelector('[data-face="F"] path')!.getAttribute('d')
      const panStart = performance.now()
      act(() => raf.mock.lastCall![0](panStart + 130))
      expect(container.querySelector('[data-face="F"] path')!.getAttribute('d')).not.toBe(afterTurn)
      expect(container.querySelector('[data-guidance]')).toBeNull()
      act(() => raf.mock.lastCall![0](panStart + 350))
      expect(container.querySelector('[data-target="31"]')).toBeInTheDocument()
      expect(container.querySelector('[data-guidance]')).toHaveAttribute('data-guidance', "D'")
    } finally {
      raf.mockRestore()
    }
  })

  it('preserves manual orbit, hides occluded arrows and resets to the teaching view without motion', () => {
    const { container, rerender } = render(<PlayCube {...initial} reducedMotion viewFace="L" guidanceMove="L" />)
    const svg = container.querySelector('svg')!
    const raf = vi.spyOn(window, 'requestAnimationFrame')
    try {
      expect(svg.querySelector('[data-guidance]')).toBeInTheDocument()
      expect(svg.querySelector('[data-face="U"]')).toBeInTheDocument()
      expect(svg.querySelector('[data-face="F"]')).toBeInTheDocument()
      for (let i = 0; i < 4; i++) fireEvent.keyDown(svg, { key: 'ArrowLeft' })
      expect(svg.querySelector('[data-guidance]')).toBeNull()
      fireEvent.keyDown(svg, { key: 'Home' })
      expect(svg.querySelector('[data-guidance]')).toBeInTheDocument()
      rerender(<PlayCube {...initial} reducedMotion viewFace="B" guidanceMove="B2" />)
      expect(svg.querySelector('[data-face="U"]')).toBeInTheDocument()
      expect(svg.querySelector('[data-face="R"]')).toBeInTheDocument()
      expect(svg.querySelector('[data-guidance]')).toHaveAttribute('data-guidance', 'B2')
      expect(svg.querySelector('[stroke-dasharray]')).toBeNull()
      expect(raf).not.toHaveBeenCalled()
    } finally {
      raf.mockRestore()
    }
  })

  it('turns a tapped face, supports inverse keys and keeps drags separate from moves', () => {
    const onMove = vi.fn()
    const { container, rerender } = render(<PlayCube {...initial} onMove={onMove} />)
    const svg = container.querySelector('svg')!
    vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 400))
    const red = svg.querySelector('[data-face="R"] path')!
    fireEvent.pointerDown(red, { pointerId: 1 })
    fireEvent.pointerUp(svg, { pointerId: 1 })
    fireEvent.keyDown(svg, { key: 'F', shiftKey: true })
    expect(onMove.mock.calls).toEqual([['R'], ["F'"]])

    fireEvent.pointerDown(red, { pointerId: 2, clientX: 80 })
    fireEvent.pointerMove(svg, { pointerId: 2, clientX: 250 })
    fireEvent.pointerUp(svg, { pointerId: 2, clientX: 250 })
    expect(onMove).toHaveBeenCalledTimes(2)
    expect(svg.querySelectorAll('[data-face="L"]')).toHaveLength(9)
    rerender(<PlayCube {...initial} resetKey={1} onMove={onMove} />)
    expect(container.querySelectorAll('[data-face="R"]')).toHaveLength(9)
  })

  it('animates a right turn, then shows the green strip on top and honors reduced motion', () => {
    const { container, rerender } = render(<PlayCube {...initial} />)
    const rightTurn = applyMoves(SOLVED_STATE, 'R')
    const greenOnTop = () => container.querySelectorAll('[data-face="U"] path[fill$="-F)"]')
    const path = () => container.querySelector('[data-face="R"] path')!.getAttribute('d')
    const original = path()

    const raf = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
    try {
      rerender(<PlayCube {...initial} state={rightTurn} />)
      const start = performance.now()
      act(() => raf.mock.lastCall![0](start + 150))
      expect(path()).not.toBe(original)
      act(() => raf.mock.lastCall![0](start + 500))
      expect(path()).toBe(original)
      expect(greenOnTop()).toHaveLength(3)
      rerender(<PlayCube {...initial} reducedMotion />)
      expect(greenOnTop()).toHaveLength(0)
    } finally {
      raf.mockRestore()
    }
  })

  it('shows floating directional arrows on hover, clicks to turn, hides on leave, and suppresses in paint mode', () => {
    vi.useFakeTimers()
    try {
      const onMove = vi.fn()
      const { container, rerender } = render(<PlayCube {...initial} swipeTurns onMove={onMove} reducedMotion />)
      const svg = container.querySelector('svg')!
      // Hover top-right corner of Front face (index 20 -> belongs to U and R layers -> 4 floating arrows)
      const corner = svg.querySelector('[data-index="20"] path')!
      fireEvent.pointerMove(corner, { pointerType: 'mouse' })
      const moves = [...container.querySelectorAll('[data-gizmo-move]')].map(el => el.getAttribute('data-gizmo-move')).sort()
      expect(moves).toEqual(['R', "R'", 'U', "U'"])

      // Clicking the floating R arrow directly triggers R and dismisses the gizmo
      fireEvent.click(container.querySelector('[data-gizmo-move="R"]')!)
      expect(onMove).toHaveBeenCalledWith('R')
      expect(container.querySelectorAll('[data-gizmo-move]')).toHaveLength(0)

      // Hover again then leave the shell -> gizmo fades away after the 140ms bridge
      fireEvent.pointerMove(corner, { pointerType: 'mouse' })
      expect(container.querySelectorAll('[data-gizmo-move]')).toHaveLength(4)
      fireEvent.pointerLeave(container.querySelector('.direct-puzzle-shell')!)
      act(() => vi.advanceTimersByTime(160))
      expect(container.querySelectorAll('[data-gizmo-move]')).toHaveLength(0)

      // Hovering a center sticker (index 22) shows no arrows; paint mode suppresses gizmo completely
      fireEvent.pointerMove(svg.querySelector('[data-index="22"] path')!, { pointerType: 'mouse' })
      expect(container.querySelectorAll('[data-gizmo-move]')).toHaveLength(0)

      rerender(<PlayCube {...initial} swipeTurns onMove={onMove} onPaint={vi.fn()} reducedMotion />)
      fireEvent.pointerMove(svg.querySelector('[data-index="20"] path')!, { pointerType: 'mouse' })
      expect(container.querySelectorAll('[data-gizmo-move]')).toHaveLength(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('supports live 1:1 drag rotation on D/L faces and touch tap-to-show floating arrows', () => {
    const onMove = vi.fn()
    const { container } = render(<PlayCube {...initial} swipeTurns onMove={onMove} reducedMotion />)
    const svg = container.querySelector('svg')!
    vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 400))

    // Bottom-left front corner (index 24) supports D and L layers
    const bottomLeft = svg.querySelector('[data-index="24"] path')!
    const beforePath = bottomLeft.getAttribute('d')
    fireEvent.pointerDown(bottomLeft, { pointerId: 7, pointerType: 'mouse', clientX: 100, clientY: 100 })
    fireEvent.pointerMove(svg, { pointerId: 7, pointerType: 'mouse', clientX: 100, clientY: 122 })
    // Layer visually rotated 1:1 during drag before release!
    expect(svg.querySelector('[data-index="24"] path')!.getAttribute('d')).not.toBe(beforePath)
    fireEvent.pointerMove(svg, { pointerId: 7, pointerType: 'mouse', clientX: 100, clientY: 155 })
    fireEvent.pointerUp(svg, { pointerId: 7, pointerType: 'mouse', clientX: 100, clientY: 155 })
    expect(onMove).toHaveBeenLastCalledWith('L')

    // Touch tap on an outer sticker pins floating directional arrows
    fireEvent.pointerDown(svg.querySelector('[data-index="20"] path')!, { pointerId: 8, pointerType: 'touch', clientX: 120, clientY: 120 })
    fireEvent.pointerUp(svg, { pointerId: 8, pointerType: 'touch', clientX: 120, clientY: 120 })
    expect(container.querySelector('[data-gizmo-move="U"]')).toBeInTheDocument()
    fireEvent.click(container.querySelector('[data-gizmo-move="U"]')!)
    expect(onMove).toHaveBeenLastCalledWith('U')
  })

  it('keeps directional shading neutral and subtle so sticker hues stay consistent during turns', () => {
    const { container, rerender } = render(<PlayCube {...initial} />)
    const checkShading = () => {
      const overlays = Array.from(container.querySelectorAll('[data-index] path[fill-opacity]'))
      expect(overlays.length).toBeGreaterThan(0)
      for (const el of overlays) {
        expect(['#fff', '#000']).toContain(el.getAttribute('fill'))
        expect(Number(el.getAttribute('fill-opacity'))).toBeLessThanOrEqual(0.03)
      }
    }
    checkShading()

    const raf = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
    try {
      rerender(<PlayCube {...initial} state={applyMoves(SOLVED_STATE, 'R')} />)
      act(() => raf.mock.lastCall![0](performance.now() + 150))
      checkShading()
    } finally {
      raf.mockRestore()
    }
  })
})
