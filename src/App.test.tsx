import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, it, expect, vi } from 'vitest'

const IMPORTED_STATE =
  'UUUUUUUUU' + 'RRRRRRRRR' + 'FFFFFFFFF' + 'DDDDDDDDD' + 'LLLLLLLLL' + 'BBBBBBBBB'

const appMocks = vi.hoisted(() => ({
  initSolver: vi.fn(),
  isSolverReady: vi.fn(),
  loadImageToBuffer: vi.fn(),
  parseNet: vi.fn(),
  parseFace: vi.fn(),
  sampleFace: vi.fn(),
  classifyScannedFaces: vi.fn(),
  classifyScannedFaces2x2: vi.fn(),
  classifyScannedFaces4x4: vi.fn(),
  classifyScannedFaces5x5: vi.fn(),
  solve: vi.fn(),
  solveTight: vi.fn(),
  terminateSolver: vi.fn(),
}))

// jsdom has no canvas renderer. Poster rendering is tested in socialPoster.test.ts.
vi.mock('./socialPoster', () => ({
  createSocialPoster: vi.fn().mockRejectedValue(new Error('Canvas unavailable')),
}))

// jsdom has no WebGL, so swap the 3D component for a stub.
vi.mock('./Cube3D', () => ({
  Cube3D: () => null,
}))

vi.mock('cubing/twisty', () => import('./testTwistyPlayer'))

vi.mock('./MiniCube3D', () => ({
  MiniCube3D: () => (
    <div aria-label="2x2 3D cube preview">
      {Array.from({ length: 12 }, (_, index) => (
        <span key={index} aria-label={`2x2 3D sticker ${index + 1}`} />
      ))}
    </div>
  ),
}))

vi.mock('./Cube4443D', () => ({
  Cube4443D: () => (
    <div aria-label="4x4 3D cube preview">
      {Array.from({ length: 48 }, (_, index) => (
        <span key={index} aria-label={`4x4 3D sticker ${index + 1}`} />
      ))}
    </div>
  ),
}))

vi.mock('./Cube5553D', () => ({
  Cube5553D: () => (
    <div aria-label="5x5 3D cube preview">
      {Array.from({ length: 75 }, (_, index) => (
        <span key={index} aria-label={`5x5 3D sticker ${index + 1}`} />
      ))}
    </div>
  ),
}))

vi.mock('./imageLoader', () => ({
  loadImageToBuffer: appMocks.loadImageToBuffer,
}))

vi.mock('./parser', () => ({
  parseNet: appMocks.parseNet,
  parseFace: appMocks.parseFace,
  sampleFace: appMocks.sampleFace,
  classifyScannedFaces: appMocks.classifyScannedFaces,
  classifyScannedFaces2x2: appMocks.classifyScannedFaces2x2,
  classifyScannedFaces4x4: appMocks.classifyScannedFaces4x4,
  classifyScannedFaces5x5: appMocks.classifyScannedFaces5x5,
}))

// jsdom's Worker support is limited. Mock the solver layer so App can mount
// without spinning up a real worker. Re-export the sync utilities cubejs is
// already happy to provide; only the async solve/solveTight/init are stubbed.
vi.mock('./solver', async () => {
  const core = await import('./solver-core')
  return {
    ...core,
    initSolver: appMocks.initSolver,
    isSolverReady: appMocks.isSolverReady,
    solve: appMocks.solve,
    solveTight: appMocks.solveTight,
    terminateSolver: appMocks.terminateSolver,
    cancelPendingSolves: vi.fn(),
  }
})

import App from './App'
import { I18nProvider } from './i18n'
import { applyMoves } from './solver-core'
import { lessons } from './lessons'
import { encodeRelay, type Relay } from './party'
import { LIVE_PUZZLE_IDS } from './puzzles/catalog'

describe('App', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
        clear: () => store.clear(),
      },
    })
    window.history.replaceState(null, '', '/')
    appMocks.initSolver.mockResolvedValue(undefined)
    appMocks.isSolverReady.mockReturnValue(true)
    appMocks.loadImageToBuffer.mockResolvedValue({
      width: 1,
      height: 1,
      data: new Uint8ClampedArray(4),
    })
    appMocks.parseNet.mockReturnValue({
      ok: true,
      state: IMPORTED_STATE,
      samples: {},
    })
    appMocks.parseFace.mockReturnValue(['U', 'U', 'U', 'U', 'U', 'U', 'U', 'U', 'U'])
    appMocks.sampleFace.mockReturnValue([
      [255, 255, 255],
      [255, 255, 255],
      [255, 255, 255],
      [255, 255, 255],
      [255, 255, 255],
      [255, 255, 255],
      [255, 255, 255],
      [255, 255, 255],
      [255, 255, 255],
    ])
    appMocks.classifyScannedFaces.mockReturnValue({
      ok: true,
      state: IMPORTED_STATE,
      samples: {},
    })
    appMocks.classifyScannedFaces5x5.mockReturnValue({
      ok: true,
      state:
        'U'.repeat(25) +
        'R'.repeat(25) +
        'F'.repeat(25) +
        'D'.repeat(25) +
        'L'.repeat(25) +
        'B'.repeat(25),
      samples: {},
    })
    appMocks.solve.mockResolvedValue(['R'])
    appMocks.solveTight.mockResolvedValue(['R'])
    appMocks.terminateSolver.mockImplementation(() => {})
    Object.defineProperty(window.navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: vi.fn() }],
        }),
      },
    })
    Object.defineProperty(window.navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    })
  })

  it('renders the title', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: 'SolveJoy · Learn' })).toHaveTextContent('SolveJoy')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Online 3×3 Rubik’s Cube Solver')
    expect(document.title).toMatch(/Rubik's Cube Solver Online.+SolveJoy/)
  })

  it('shares the original lesson after a win and opens a challenge without inheriting stars', async () => {
    window.history.replaceState(null, '', '/?lesson=3')
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Half turn' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Stars earned 0' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clockwise' }))
    fireEvent.click(screen.getByRole('button', { name: 'Clockwise' }))
    fireEvent.click(screen.getByRole('button', { name: 'Share' }))
    const panel = await screen.findByRole('dialog', { name: 'Share card' })
    expect(within(panel).getByRole('link', { name: /lesson=3/ })).toHaveAttribute('href', location.origin + '/?lesson=3')
  })

  it('keeps the same daily challenge when shared across time zones', async () => {
    window.history.replaceState(null, '', '/?mode=daily&day=2026-12-31')
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Share' }))
    const panel = await screen.findByRole('dialog', { name: 'Share card' })
    expect(within(panel).getByRole('link', { name: /day=2026-12-31/ })).toHaveAttribute('href', location.href)
  })

  it('links the team games and keeps progress codes out of search and social metadata', async () => {
    window.history.replaceState(null, '', '/?mode=blind#blind=S0357-4448')
    render(<App />)
    const team = within(screen.getByRole('navigation', { name: 'Play together' }))
    const canonical = () => document.head.querySelector('link[rel=canonical]')?.getAttribute('href')
    expect(canonical()).toBe('https://rubikssolver.pro/?mode=blind')
    expect(document.head.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(canonical())
    expect(screen.getByRole('main')).toHaveAttribute('data-world', 'cosmos')
    fireEvent.click(team.getByRole('link', { name: 'Lantern festival' }))
    expect(screen.getByRole('main')).toHaveAttribute('data-world', 'lunar')
    expect(canonical()).toBe('https://rubikssolver.pro/?mode=lantern')
    expect(window.location.hash).toBe('')
    fireEvent.click(team.getByRole('link', { name: 'Mystery duo' }))
    expect(window.location.hash).toBe('#blind=S0357-4448')
    fireEvent.click(team.getByRole('link', { name: 'Patterns' }))
    expect(await screen.findByRole('heading', { name: 'Candy stripes' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Right layer up 90° · R' })).toBeInTheDocument()
    expect(window.location.search).toBe('?mode=party')
  })

  it('opens an invitation at the next player and carries that game through navigation', async () => {
    const game: Relay = { level: 1, theme: 'lunar', players: 2, moves: ['U'] }
    const code = encodeRelay(game)
    window.history.replaceState(null, '', '/?mode=party#play=' + code)
    render(<App />)
    expect(await screen.findByText('Player 2')).toBeVisible()
    expect(screen.getByRole('main')).toHaveAttribute('data-world', 'lunar')
    const nav = within(screen.getByLabelText('Workspace'))
    fireEvent.click(nav.getByRole('link', { name: 'SolveJoy · Learn' }))
    expect(screen.getByRole('main')).toHaveAttribute('data-world', 'classic')
    fireEvent.click(nav.getByRole('link', { name: 'Party' }))
    expect(window.location.hash).toBe('#play=' + code)
    fireEvent.click(await screen.findByRole('button', { name: "Right layer down 90° · R'" }))
    expect(screen.getByText('Team victory!')).toBeVisible()
    expect(window.location.hash).toBe('#play=' + encodeRelay({ ...game, moves: ['U', "R'"] }))
  })

  it('keeps the chosen notation and learning world separate from the party theme', async () => {
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByTitle('Cube theme'))
    fireEvent.click(screen.getByRole('button', { name: 'Reef' }))
    fireEvent.click(screen.getByTitle('Settings'))
    fireEvent.click(screen.getByRole('button', { name: 'Visual' }))
    unmount()
    render(<App />)
    expect(screen.getByRole('main')).toHaveAttribute('data-world', 'ocean')
    fireEvent.click(screen.getByRole('link', { name: 'Party' }))
    expect(await screen.findByRole('heading', { name: 'Candy stripes' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Right layer up 90°' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveAttribute('data-world', 'plush')
    fireEvent.click(screen.getByTitle('Settings'))
    fireEvent.click(screen.getByRole('button', { name: 'Notation' }))
    expect(screen.getByRole('button', { name: 'R' })).toHaveTextContent(/^R$/)
  })

  it('enters the full course from the daily challenge and accepts the cube displayed by the solver', async () => {
    window.history.replaceState(null, '', '/?mode=daily')
    render(<App />)
    const nav = within(screen.getByLabelText('Workspace'))
    fireEvent.click(nav.getByRole('link', { name: 'Full solve' }))
    expect(window.location.search).toBe('?mode=course')
    expect(await screen.findByRole('heading', { name: '3×3 adventure' })).toBeInTheDocument()
    fireEvent.click(nav.getByRole('link', { name: 'Cube Solver' }))
    fireEvent.click(screen.getByRole('button', { name: 'Play with this cube' }))
    const editor = await screen.findByRole('dialog', { name: 'Enter my cube' })
    fireEvent.click(within(editor).getByRole('button', { name: 'Play with this cube' }))
    expect(screen.getByRole('button', { name: 'I made the turn · R' })).toBeEnabled()
  })

  it('coaches mistakes and saves one star per completed level on this device', () => {
    const { unmount } = render(<App />)
    expect(screen.getByRole('heading', { name: 'White cross' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Turn down' }))
    expect(screen.getByText(/other direction/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Stars earned 0' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Undo/ }))
    expect(screen.getByRole('button', { name: 'Hint' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Turn up' }))
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    fireEvent.click(screen.getByRole('button', { name: 'Turn up' }))
    expect(screen.getByRole('link', { name: 'Stars earned 1' })).toBeInTheDocument()
    unmount()
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Top layer' })).toBeInTheDocument()
  })

  it('supports a half turn in either direction without counting a demo as a win', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Half turn/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Show me' }))
    expect(screen.getByRole('button', { name: 'Clockwise' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Show me' }))
    fireEvent.click(screen.getByRole('button', { name: 'Counterclockwise' }))
    expect(screen.getByRole('link', { name: 'Stars earned 0' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Counterclockwise' }))
    expect(screen.getByRole('heading', { name: 'Nicely done!' })).toBeInTheDocument()
  })

  it('walks a real cube through setup and solves the exact lesson state on request', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Top layer/ }))
    fireEvent.click(screen.getByRole('button', { name: /Try on a real cube/ }))
    expect(screen.getByText(/Start solved, white on top and green in front/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Next · U/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Ready to play' }))
    fireEvent.click(screen.getByRole('button', { name: 'See the solution' }))
    await waitFor(() => expect(appMocks.solve).toHaveBeenCalledWith(applyMoves(IMPORTED_STATE, lessons[1].setup)))
  })

  it('opens shared states in the solver and blocks impossible edits until corrected', () => {
    window.history.replaceState(null, '', '/#state=' + IMPORTED_STATE)
    render(<App />)
    expect(screen.queryByRole('heading', { name: 'White cross' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Paint' }))
    fireEvent.click(screen.getByRole('button', { name: 'Show all faces' }))
    fireEvent.click(screen.getByRole('button', { name: 'R1: R' }))
    expect(screen.getByRole('button', { name: 'Auto solve' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Red · 8/9' }))
    fireEvent.click(screen.getByRole('button', { name: 'R1: U' }))
    expect(screen.getByRole('button', { name: 'Auto solve' })).toBeEnabled()
  })

  it('automatically solves a valid imported image state on the main screen', async () => {
    const { container } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Import net' }))
    const input = container.querySelector('input[type="file"]') as HTMLInputElement

    fireEvent.change(input, {
      target: { files: [new File(['cube'], 'cube.png', { type: 'image/png' })] },
    })

    await waitFor(() => expect(appMocks.solve).toHaveBeenCalledWith(IMPORTED_STATE))
    expect(await screen.findByLabelText('Solution steps')).toBeInTheDocument()
    expect(screen.getByLabelText('Playback controls')).toBeInTheDocument()
  })

  it('connects all six puzzle types to practice and solving with visible FAQ matching the structured data', () => {
    const { container } = render(<App />)
    const collection = within(container.querySelector<HTMLElement>('.puzzle-map')!)
    for (const id of LIVE_PUZZLE_IDS) {
      expect(collection.getAllByRole('link').some(link => link.getAttribute('href') === '/?mode=trail&cube=' + id)).toBe(true)
    }
    expect(collection.getAllByRole('link', { name: /Open solver/ })).toHaveLength(6)
    const questions = [...container.querySelectorAll('.help-questions details')]
    expect(questions).toHaveLength(9)
    const schema = JSON.parse(document.querySelector('script[data-page-schema]')!.textContent!)
    const faq = schema['@graph'].find((item: Record<string, unknown>) => item['@type'] === 'FAQPage')
    expect(faq.mainEntity).toHaveLength(questions.length)
    questions.forEach((item, i) => {
      expect(faq.mainEntity[i].name).toBe(item.querySelector('summary')!.textContent)
      expect(faq.mainEntity[i].acceptedAnswer.text).toBe(item.querySelector('p')!.textContent)
    })
  })

  it('edits the chosen 3D sticker without turning a layer and supports undo', () => {
    window.history.replaceState(null, '', '/#state=' + IMPORTED_STATE)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Paint' }))
    const cube = screen.getByLabelText('3D cube preview')
    fireEvent.pointerDown(cube.querySelector('[data-index="9"] path')!, { pointerId: 1 })
    fireEvent.pointerUp(cube, { pointerId: 1 })
    expect(screen.getByRole('status')).toHaveTextContent('White 10/9')
    expect(screen.getByRole('button', { name: 'Auto solve' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.getByRole('button', { name: 'Auto solve' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'White · 9/9' })).toBeInTheDocument()
  })

  it('offers a manual correction for a recognized net with incorrect color counts', async () => {
    appMocks.parseNet.mockReturnValueOnce({ ok: true, state: 'R' + IMPORTED_STATE.slice(1), samples: {} })
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Import net' }))
    fireEvent.click(screen.getByRole('button', { name: 'Try this example' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/possible cube/i)
    fireEvent.click(screen.getByRole('button', { name: 'Review colors' }))
    expect(screen.getByRole('button', { name: 'Auto solve' })).toBeDisabled()
  })

  it('returns a localized guide URL on a direct visit and puzzle change', async () => {
    window.history.replaceState(null, '', '/?mode=guide&cube=222')
    render(<App />)
    expect(await screen.findByRole('heading', { level: 1, name: /2x2 Mini Cube Guide/i })).toBeVisible()
    expect(document.querySelector('link[rel=canonical]')).toHaveAttribute('href', 'https://rubikssolver.pro/?mode=guide&cube=222')
    fireEvent.click(screen.getByRole('button', { name: '3x3' }))
    expect(document.title).toContain("How to Solve a 3x3 Rubik's Cube")
    expect(location.search).toBe('?mode=guide')
  })

  it('renders solver-family navigation without duplicate phase rails', async () => {
    const { container } = render(<App />)
    const nav = screen.getByLabelText('Workspace')

    expect(within(nav).getByRole('link', { name: /Cube Solver/i })).toBeInTheDocument()
    expect(within(nav).getByRole('button', { name: /All Solvers/i })).toBeInTheDocument()
    fireEvent.click(within(nav).getByRole('button', { name: /All Solvers/i }))
    expect(within(nav).getByRole('link', { name: /2x2 Solver/i })).toHaveAttribute(
      'href',
      '/2x2x2-solver',
    )
    expect(within(nav).getByRole('link', { name: /4x4 Solver/i })).toHaveAttribute(
      'href',
      '/4x4x4-solver',
    )
    expect(within(nav).getByRole('link', { name: /5x5 Solver/i })).toHaveAttribute(
      'href',
      '/5x5x5-solver',
    )
    expect(within(nav).getByRole('link', { name: /Pyraminx Solver/i })).toHaveAttribute(
      'href',
      '/pyraminx-solver',
    )
    expect(within(nav).getByRole('link', { name: /Skewb Solver/i })).toHaveAttribute(
      'href',
      '/skewb-solver',
    )
    expect(within(nav).queryByRole('link', { name: /^Solve$/i })).not.toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: /Guide/i })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: /About/i })).toHaveAttribute('href', '/about')
    expect(screen.queryByRole('button', { name: /Challenge/i })).not.toBeInTheDocument()
    expect(container.querySelector('.phase-rail')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: /Guide/i }))
    expect(await screen.findByRole('heading', { name: /Operation Guide/i })).toBeVisible()
    expect(screen.queryByText(/Solve Flow/i)).not.toBeInTheDocument()
  })

  it('toggles the mobile solver tray from the All Solvers control', () => {
    const { container } = render(<App />)
    const button = screen.getByRole('button', { name: /All Solvers/i })
    const tray = container.querySelector('#mobile-solver-tray') as HTMLElement

    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(tray).toHaveAttribute('hidden')

    fireEvent.click(button)

    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(tray).not.toHaveAttribute('hidden')
    expect(within(tray).getByRole('link', { name: /2x2 Solver/i })).toHaveAttribute(
      'href',
      '/2x2x2-solver',
    )
    expect(within(tray).getByRole('link', { name: /5x5 Solver/i })).toHaveAttribute(
      'href',
      '/5x5x5-solver',
    )

    fireEvent.click(within(tray).getByRole('link', { name: /5x5 Solver/i }))

    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(window.location.pathname).toBe('/5x5x5-solver')
  })

  it('keeps capture and input tools on the home page and reserves manual controls for the solver', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: /Solve Your Own 3×3 Rubik’s Cube Online/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Scan 6 faces/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Random Scramble/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Turn by hand/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /See the solution/i })).toBeEnabled()

    fireEvent.click(screen.getByRole('button', { name: /Scan 6 faces/i }))
    expect(screen.getByText(/6-face capture/i)).toBeInTheDocument()
    expect(screen.getByText(/0 \/ 6 faces captured/i)).toBeInTheDocument()
    const captureFaces = screen.getByLabelText('Faces to capture')
    expect(within(captureFaces).getByTitle('U Up')).toHaveTextContent('U')
    expect(within(captureFaces).getByTitle('U Up')).toHaveTextContent('Up')
    expect(within(captureFaces).getByTitle('R Right')).toHaveTextContent('R')
    expect(within(captureFaces).getByTitle('R Right')).toHaveTextContent('Right')
  })

  it('keeps the main screen focused on 3D preview and solve choices', () => {
    window.history.replaceState(null, '', '/?mode=solve')
    render(<App />)

    expect(screen.queryByRole('button', { name: /Review U/i })).not.toBeInTheDocument()
    expect(screen.getByLabelText(/3D cube preview/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Solve choices/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Auto solve/i })).not.toBeDisabled()
    expect(screen.queryByRole('heading', { name: /Edit Net/i })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Rotate View/i }))
    expect(screen.getByText(/3D preview is draggable/i)).toBeInTheDocument()
  })

  it('supports solve controls and records manual moves', async () => {
    window.history.replaceState(null, '', '/?mode=solve')
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /Random Scramble/i }))
    fireEvent.click(screen.getByRole('button', { name: /Auto solve/i }))
    const routePanel = await screen.findByLabelText('Solution steps')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Solution steps')
    expect(await screen.findByLabelText('Playback controls')).toBeInTheDocument()
    expect(screen.queryByLabelText('Solve choices')).not.toBeInTheDocument()
    expect(within(routePanel).getByText(/^R$/)).toBeInTheDocument()
  })

  it('renders puzzle-specific guides for every live solver', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('link', { name: /Guide/i }))
    expect(await screen.findByRole('heading', { name: /3x3 Rubik's Cube Guide/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Seven levels to solve/i })).toBeInTheDocument()

    const expectedHeadings: Record<(typeof LIVE_PUZZLE_IDS)[number], RegExp> = {
      '222': /2x2 Mini Cube Guide/i,
      '333': /3x3 Rubik's Cube Guide/i,
      '444': /4x4 Rubik's Revenge Guide/i,
      '555': /5x5 Professor's Cube Guide/i,
      pyraminx: /^Pyraminx Guide$/i,
      skewb: /^Skewb Guide$/i,
    }
    const selectorNames: Record<(typeof LIVE_PUZZLE_IDS)[number], RegExp> = {
      '222': /2x2/i,
      '333': /3x3/i,
      '444': /4x4/i,
      '555': /5x5/i,
      pyraminx: /Pyraminx/i,
      skewb: /Skewb/i,
    }

    for (const puzzleId of LIVE_PUZZLE_IDS) {
      fireEvent.click(screen.getByRole('button', { name: selectorNames[puzzleId] }))
      expect(screen.getByRole('heading', { name: expectedHeadings[puzzleId] })).toBeInTheDocument()
    }

    fireEvent.click(screen.getByRole('button', { name: selectorNames['333'] }))
    for (const name of [/White cross/i, /White corners/i, /Middle layer/i, /Yellow cross/i,
      /Match the edges/i, /Place the corners/i, /Turn the corners/i]) {
      expect(screen.getByRole('button', { name })).toBeVisible()
    }
    expect(screen.queryByRole('heading', { name: /Edit Net/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /3D Preview/i })).not.toBeInTheDocument()
    expect(screen.queryByText(/F2L_01/i)).not.toBeInTheDocument()
  })

  it('does not expose cube-size selector buttons in the solve surface', () => {
    window.history.replaceState(null, '', '/?mode=solve')
    render(<App />)

    expect(screen.queryByRole('button', { name: /2x2/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /4x4/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /5x5/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Auto solve/i })).not.toBeDisabled()
  })

  it('shares a copyable cube state from the 3×3 solver', async () => {
    window.history.replaceState(null, '', '/?mode=solve')
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /^Share$/i }))

    expect(await screen.findByLabelText('Share card')).toBeInTheDocument()
    expect(screen.getByText(/#state=/i)).toBeInTheDocument()
    expect(window.navigator.clipboard.writeText).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
    expect(window.navigator.clipboard.writeText).toHaveBeenCalledWith(expect.stringContaining('#state='))
  })

  it('shows manual turn controls on the main screen', () => {
    window.history.replaceState(null, '', '/?mode=solve')
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /Turn by hand/i }))

    expect(screen.getByLabelText('Operation Controls')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^U$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^R$/i })).toBeInTheDocument()
  })

  it('switches the interface language from settings', () => {
    render(
      <I18nProvider>
        <App />
      </I18nProvider>,
    )

    fireEvent.click(screen.getByTitle('Settings'))
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'zh' } })

    const nav = screen.getByLabelText('工作区')
    expect(within(nav).getByRole('link', { name: /魔方求解/i })).toBeInTheDocument()
    fireEvent.click(within(nav).getByRole('button', { name: /全部求解器/i }))
    expect(within(nav).getByRole('link', { name: /介绍/i })).toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: /^求解$/i })).not.toBeInTheDocument()
  })

  it('localizes every non-3x3 solver workspace in Chinese', async () => {
    window.localStorage.setItem('rubiks-solver:language', 'zh')
    window.localStorage.setItem('rubiks-solver:language-source', 'manual')

    const cases = [
      {
        route: '/2x2x2-solver',
        heading: /2x2 魔方主控/i,
        randomLabel: /随机 2x2 打乱/i,
      },
      {
        route: '/4x4x4-solver',
        heading: /4x4 魔方主控/i,
        randomLabel: /随机 4x4 打乱/i,
      },
      {
        route: '/5x5x5-solver',
        heading: /5x5 魔方主控/i,
        randomLabel: /随机 5x5 打乱/i,
      },
      {
        route: '/pyraminx-solver',
        heading: /金字塔求解器/i,
        randomLabel: /随机金字塔打乱/i,
      },
      {
        route: '/skewb-solver',
        heading: /Skewb 求解器/i,
        randomLabel: /随机 Skewb 打乱/i,
      },
    ] as const

    for (const testCase of cases) {
      window.history.replaceState(null, '', testCase.route)
      const { unmount } = render(
        <I18nProvider>
          <App />
        </I18nProvider>,
      )

      expect(await screen.findByRole('heading', { name: testCase.heading })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: testCase.randomLabel })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /手工求解/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /AI 求解/i })).toBeInTheDocument()
      expect(screen.queryByText(/Cube Control|Preview the|Photo Solve|Random Scramble|Manual Solve/i)).not.toBeInTheDocument()

      unmount()
    }
  })

  it('links from the home page to an SEO about page with route metadata', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /All Solvers/i }))
    fireEvent.click(screen.getByRole('link', { name: /About/i }))

    expect(screen.getByRole('heading', { name: /Online Rubik's Cube Solver for 2x2, 3x3/i })).toBeInTheDocument()
    expect(screen.getByText(/What SolveJoy can do/i)).toBeInTheDocument()
    expect(screen.getByText(/Independent puzzle introductions/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /2x2 Mini Cube/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Rubik's Revenge 4x4/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: /^Pyraminx$/i })).toBeInTheDocument()
    expect(screen.getByText(/How it helps in practice/i)).toBeInTheDocument()
    expect(window.location.pathname).toBe('/about')
    await waitFor(() => {
      expect(document.title).toMatch(/About SolveJoy/i)
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rubikssolver.pro/about',
      )
    })

    fireEvent.click(screen.getByRole('button', { name: /Open Cube Solver/i }))
    expect(window.location.pathname).toBe('/')
    expect(window.location.search).toBe('?mode=solve')
    expect(screen.getByRole('heading', { level: 1, name: 'Online 3×3 Rubik’s Cube Solver' })).toBeInTheDocument()
  })

  it('opens the 2x2 how-to SEO page with guide copy and solver CTA', async () => {
    window.history.replaceState(null, '', '/how-to-solve-a-2x2-rubiks-cube')

    render(<App />)

    expect(screen.getByRole('heading', { name: /How to Solve a 2x2 Rubik's Cube/i })).toBeInTheDocument()
    expect(screen.getByText(/The 2x2 cube is a corner-only puzzle/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /2x2 method at a glance/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Common 2x2 mistakes/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Open the 2x2 solver/i })).toHaveAttribute(
      'href',
      '/2x2x2-solver',
    )
    await waitFor(() => {
      expect(document.title).toMatch(/How to Solve a 2x2 Rubik's Cube/i)
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rubikssolver.pro/how-to-solve-a-2x2-rubiks-cube',
      )
      expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
        'content',
        expect.stringMatching(/2x2 Rubik's Cube/i),
      )
    })
  })

  it('opens the 4x4 how-to SEO page without overstating solver scope', async () => {
    window.history.replaceState(null, '', '/how-to-solve-a-4x4-rubiks-cube')

    render(<App />)

    expect(screen.getByRole('heading', { name: /How to Solve a 4x4 Rubik's Cube/i })).toBeInTheDocument()
    expect(screen.getByText(/solve the centers, pair the edges, then finish it like a 3x3/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /4x4 method at a glance/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Parity cases to expect/i })).toBeInTheDocument()
    expect(screen.getByText(/known-history practice/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Open the 4x4 practice solver/i })).toHaveAttribute(
      'href',
      '/4x4x4-solver',
    )
    await waitFor(() => {
      expect(document.title).toMatch(/How to Solve a 4x4 Rubik's Cube/i)
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rubikssolver.pro/how-to-solve-a-4x4-rubiks-cube',
      )
    })
  })

  it('opens the cube solver statistics SEO page with cautious sourcing language', async () => {
    window.history.replaceState(null, '', '/how-many-people-can-solve-a-rubiks-cube')

    render(<App />)

    expect(screen.getByRole('heading', { name: /How Many People Can Solve a Rubik's Cube/i })).toBeInTheDocument()
    expect(screen.getByText(/There is no single official live count/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Why the number is hard to measure/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /What counts as being able to solve it/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Try the 3x3 solver/i })).toHaveAttribute('href', '/?mode=solve')
    expect(screen.getByRole('link', { name: /Learn with the 2x2 guide/i })).toHaveAttribute(
      'href',
      '/how-to-solve-a-2x2-rubiks-cube',
    )
    await waitFor(() => {
      expect(document.title).toMatch(/How Many People Can Solve a Rubik's Cube/i)
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rubikssolver.pro/how-many-people-can-solve-a-rubiks-cube',
      )
    })
  })

  it('opens the 2x2 solver route with route metadata', async () => {
    window.history.replaceState(null, '', '/2x2x2-solver')

    render(<App />)

    expect(await screen.findByRole('heading', { name: /2x2 Rubik's Cube Solver Online/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /2x2 Cube Control/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Rotate View/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Share/i })).toBeInTheDocument()
    expect(screen.getByLabelText('2x2 main cube frame')).toBeInTheDocument()
    expect(screen.getByLabelText('2x2 solve dock')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Photo Solve/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Manual Solve/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /AI Solve/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Random 2x2 scramble/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Solve 2x2$/i })).not.toBeInTheDocument()
    expect(screen.getByLabelText('2x2 3D cube preview')).toBeInTheDocument()
    expect(screen.getAllByLabelText(/2x2 3D sticker/i)).toHaveLength(12)
    expect(screen.getAllByLabelText(/2x2 sticker/i)).toHaveLength(24)
    const manualButton = screen.getByRole('button', { name: /Manual Solve/i })
    await waitFor(() => expect(manualButton).not.toBeDisabled())
    fireEvent.click(manualButton)
    const manualControls = await screen.findByLabelText('2x2 manual controls')
    expect(within(manualControls).getByRole('button', { name: /^U$/i })).toBeInTheDocument()
    await waitFor(() => {
      expect(document.title).toMatch(/2x2 Rubik's Cube Solver Online/i)
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rubikssolver.pro/2x2x2-solver',
      )
    })
  })

  it('generates and verifies a 2x2 solution route', async () => {
    window.history.replaceState(null, '', '/2x2x2-solver')

    render(<App />)

    fireEvent.click(await screen.findByRole('button', { name: /Random 2x2 scramble/i }))
    await screen.findByText(/Scramble ready/i)
    fireEvent.click(screen.getByRole('button', { name: /AI Solve/i }))

    const routePanel = await screen.findByLabelText('2x2 solution route')
    await waitFor(() =>
      expect(screen.getByText('Solution ready. Step through the moves.')).toBeInTheDocument(),
    )
    const routeMoves = within(routePanel).getAllByTestId('mini-cube-move')
    expect(routeMoves.length).toBeGreaterThan(0)
    expect(screen.getByText(/^Current step$/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Play/i })).toBeInTheDocument()

    for (let i = 0; i < routeMoves.length; i++) {
      fireEvent.click(screen.getByRole('button', { name: /Next/i }))
    }

    expect(screen.getByText(/Solved and verified/i)).toBeInTheDocument()
  }, 30_000)

  it('opens the 4x4 solver route with the same control workflow', async () => {
    window.history.replaceState(null, '', '/4x4x4-solver')

    render(<App />)

    expect(await screen.findByRole('heading', { name: /4x4 Rubik's Cube Solver Online/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /4x4 Cube Control/i })).toBeInTheDocument()
    expect(screen.getByLabelText('4x4 main cube frame')).toBeInTheDocument()
    expect(screen.getByLabelText('4x4 solve dock')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Photo Solve/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Manual Solve/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /AI Solve/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Random 4x4 scramble/i })).toBeInTheDocument()
    expect(screen.getByLabelText('4x4 3D cube preview')).toBeInTheDocument()
    expect(screen.getAllByLabelText(/4x4 3D sticker/i)).toHaveLength(48)
    expect(screen.getAllByLabelText(/4x4 sticker/i)).toHaveLength(96)
    const manualButton = screen.getByRole('button', { name: /Manual Solve/i })
    await waitFor(() => expect(manualButton).not.toBeDisabled())
    fireEvent.click(manualButton)
    const manualControls = await screen.findByLabelText('4x4 manual controls')
    expect(within(manualControls).getByRole('button', { name: /^U$/i })).toBeInTheDocument()
    expect(within(manualControls).getByRole('button', { name: /^Uw$/i })).toBeInTheDocument()
    await waitFor(() => {
      expect(document.title).toMatch(/4x4 Rubik's Cube Solver Online/i)
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rubikssolver.pro/4x4x4-solver',
      )
    })
  })

  it('generates and verifies a 4x4 solution route from a legal scramble', async () => {
    window.history.replaceState(null, '', '/4x4x4-solver')

    render(<App />)

    fireEvent.click(await screen.findByRole('button', { name: /Random 4x4 scramble/i }))
    await screen.findByText(/Scramble ready/i, undefined, { timeout: 30_000 })
    fireEvent.click(screen.getByRole('button', { name: /AI Solve/i }))

    const routePanel = await screen.findByLabelText('4x4 solution route')
    await waitFor(() =>
      expect(screen.getByText('Solution ready. Step through the moves.')).toBeInTheDocument(),
    )
    const routeMoves = within(routePanel).getAllByTestId('cube-444-move')
    expect(routeMoves.length).toBeGreaterThan(0)
    expect(screen.getByText(/^Current step$/i)).toBeInTheDocument()

    for (let i = 0; i < routeMoves.length; i++) {
      fireEvent.click(screen.getByRole('button', { name: /Next/i }))
    }

    expect(screen.getByText(/Solved and verified/i)).toBeInTheDocument()
  }, 35_000)

  it('opens the Pyraminx solver route and verifies a generated solution', async () => {
    window.history.replaceState(null, '', '/pyraminx-solver')

    render(<App />)

    expect(await screen.findByRole('heading', { name: /^Pyraminx Solver Online$/i })).toBeInTheDocument()
    expect(screen.getByLabelText('Pyraminx Solver Online main puzzle frame')).toBeInTheDocument()
    expect(screen.getByLabelText('Pyraminx Solver Online interactive puzzle preview')).toHaveAttribute(
      'data-puzzle',
      'pyraminx',
    )
    expect(screen.getByLabelText('Pyraminx Solver Online solve dock')).toBeInTheDocument()
    const scramble = screen.getByRole('button', { name: /Random Pyraminx scramble/i })
    await waitFor(() => expect(scramble).toBeEnabled())
    fireEvent.click(scramble)
    await screen.findByText(/Scramble ready/i)
    await waitFor(() =>
      expect(screen.getByLabelText('Pyraminx Solver Online interactive puzzle preview')).not.toHaveAttribute(
        'data-setup-moves',
        '',
      ),
    )
    fireEvent.click(screen.getByRole('button', { name: /AI Solve/i }))

    const routePanel = await screen.findByLabelText('Pyraminx Solver Online solution route')
    await waitFor(() =>
      expect(screen.getByText('Solution ready. Step through the moves.')).toBeInTheDocument(),
    )
    expect(within(routePanel).getAllByTestId('pattern-puzzle-move').length).toBeGreaterThan(0)
    await waitFor(() => {
      expect(document.title).toMatch(/Pyraminx Solver/i)
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rubikssolver.pro/pyraminx-solver',
      )
    })
  }, 30_000)

  it('opens the Skewb solver route and verifies a generated solution', async () => {
    window.history.replaceState(null, '', '/skewb-solver')

    render(<App />)

    expect(await screen.findByRole('heading', { name: /^Skewb Solver Online$/i })).toBeInTheDocument()
    expect(screen.getByLabelText('Skewb Solver Online main puzzle frame')).toBeInTheDocument()
    expect(screen.getByLabelText('Skewb Solver Online interactive puzzle preview')).toHaveAttribute(
      'data-puzzle',
      'skewb',
    )
    expect(screen.getByLabelText('Skewb Solver Online solve dock')).toBeInTheDocument()
    const scramble = screen.getByRole('button', { name: /Random Skewb scramble/i })
    await waitFor(() => expect(scramble).toBeEnabled())
    fireEvent.click(scramble)
    await screen.findByText(/Scramble ready/i)
    fireEvent.click(screen.getByRole('button', { name: /AI Solve/i }))

    const routePanel = await screen.findByLabelText('Skewb Solver Online solution route')
    await waitFor(() =>
      expect(screen.getByText('Solution ready. Step through the moves.')).toBeInTheDocument(),
    )
    expect(within(routePanel).getAllByTestId('pattern-puzzle-move').length).toBeGreaterThan(0)
    await waitFor(() => {
      expect(document.title).toMatch(/Skewb Solver/i)
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rubikssolver.pro/skewb-solver',
      )
    })
  }, 30_000)

  it('supports inverse manual moves in Pyraminx and Skewb practice previews', async () => {
    window.history.replaceState(null, '', '/pyraminx-solver')

    const { unmount } = render(<App />)

    expect(await screen.findByRole('heading', { name: /^Pyraminx Solver Online$/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Manual Solve/i }))
    fireEvent.click(await screen.findByRole('button', { name: "U'" }))

    await waitFor(() =>
      expect(screen.getByLabelText('Pyraminx Solver Online interactive puzzle preview')).toHaveAttribute(
        'data-setup-moves',
        "U'",
      ),
    )

    unmount()
    window.history.replaceState(null, '', '/skewb-solver')
    render(<App />)

    expect(await screen.findByRole('heading', { name: /^Skewb Solver Online$/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Manual Solve/i }))
    fireEvent.click(await screen.findByRole('button', { name: "R'" }))

    await waitFor(() =>
      expect(screen.getByLabelText('Skewb Solver Online interactive puzzle preview')).toHaveAttribute(
        'data-setup-moves',
        "R'",
      ),
    )
  }, 30_000)

  it('opens the 5x5 solver route as verified known-history practice', async () => {
    window.history.replaceState(null, '', '/5x5x5-solver')

    render(<App />)

    expect(await screen.findByRole('heading', { name: /5x5 Rubik's Cube Solver Online/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /5x5 Cube Control/i })).toBeInTheDocument()
    expect(screen.getByLabelText('5x5 main cube frame')).toBeInTheDocument()
    expect(screen.getByLabelText('5x5 solve dock')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Photo Solve/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Manual Solve/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /AI Solve/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Random 5x5 scramble/i })).toBeInTheDocument()
    expect(screen.getByLabelText('5x5 3D cube preview')).toBeInTheDocument()
    expect(screen.getAllByLabelText(/5x5 3D sticker/i)).toHaveLength(75)
    expect(screen.getAllByLabelText(/5x5 sticker/i)).toHaveLength(150)
    expect(screen.getByText(/Known-history practice/i)).toBeInTheDocument()
    const manualButton = screen.getByRole('button', { name: /Manual Solve/i })
    await waitFor(() => expect(manualButton).not.toBeDisabled())
    fireEvent.click(manualButton)
    const manualControls = await screen.findByLabelText('5x5 manual controls')
    expect(within(manualControls).getByRole('button', { name: /^U$/i })).toBeInTheDocument()
    expect(within(manualControls).getByRole('button', { name: /^Uw$/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Random 5x5 scramble/i }))
    await screen.findByText(/Scramble ready/i, undefined, { timeout: 30_000 })
    fireEvent.click(screen.getByRole('button', { name: /AI Solve/i }))

    const routePanel = await screen.findByLabelText("5x5 Rubik's Cube Solver Online solution route")
    await waitFor(() =>
      expect(screen.getByText('Solution ready. Step through the moves.')).toBeInTheDocument(),
    )
    expect(within(routePanel).getAllByTestId('pattern-puzzle-move').length).toBeGreaterThan(0)
    await waitFor(() => {
      expect(document.title).toMatch(/5x5 Rubik's Cube Solver Online/i)
      expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rubikssolver.pro/5x5x5-solver',
      )
    })
  }, 35_000)

  it('opens 5x5 photo solve with a five-by-five scanner', async () => {
    window.history.replaceState(null, '', '/5x5x5-solver')

    render(<App />)

    fireEvent.click(await screen.findByRole('button', { name: /Photo Solve/i }))

    expect(screen.getByText(/6-face capture/i)).toBeInTheDocument()
    expect(screen.getByText(/0 \/ 6 faces captured/i)).toBeInTheDocument()
    expect(document.querySelectorAll('.ar-cell')).toHaveLength(25)
  })
})
