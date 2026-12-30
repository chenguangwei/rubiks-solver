import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from './i18n'
import { PseoGeoSummary, PseoShowcase } from './PseoShowcase'

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

describe('PseoShowcase & GEO content', () => {
  it('renders GEO summary, 3 numbered visual steps, and all 6 puzzle categories for 4x4 solver', () => {
    const onNavigate = vi.fn()
    const { container } = render(
      <PseoShowcase pageKey="444" activePuzzleId="444" onNavigate={onNavigate} />,
    )

    expect(screen.getByRole('heading', { level: 2, name: /4×4 Online Rubik’s Cube Solver Overview/i })).toBeInTheDocument()
    expect(screen.getByText(/01/)).toBeInTheDocument()
    expect(screen.getByText(/02/)).toBeInTheDocument()
    expect(screen.getByText(/03/)).toBeInTheDocument()
    expect(container.querySelectorAll('.pseo-cat-card')).toHaveLength(6)
    expect(container.querySelector('.pseo-cat-card[data-active="true"]')).toHaveTextContent(/4×4 Rubik's Cube Solver/i)
    expect(container.querySelectorAll('h1')).toHaveLength(0)

    fireEvent.click(screen.getByRole('link', { name: /Stuck on 4×4 OLL or PLL parity/i }))
    expect(onNavigate).toHaveBeenCalledWith('/how-to-solve-a-4x4-rubiks-cube')
  })

  it('renders a single h1 when pageHeading is provided for footer-headed modes', () => {
    const { container } = render(
      <PseoShowcase pageKey="course" activePuzzleId="333" pageHeading="3x3 Rubik's Cube Beginner Course (7 Stages)" />,
    )
    const headings = container.querySelectorAll('h1')
    expect(headings).toHaveLength(1)
    expect(headings[0]).toHaveTextContent("3x3 Rubik's Cube Beginner Course (7 Stages)")
  })

  it('renders localized Chinese copy on PseoGeoSummary and non-3x3 solvers without English leaks', () => {
    window.localStorage.setItem('rubiks-solver:language', 'zh')
    window.localStorage.setItem('rubiks-solver:language-source', 'manual')
    render(
      <I18nProvider>
        <PseoGeoSummary pageKey="learn" />
        <PseoShowcase pageKey="222" activePuzzleId="222" />
      </I18nProvider>,
    )
    expect(screen.getByText(/关于 SolveJoy 在线魔方求解与 3D 入门/)).toBeInTheDocument()
    expect(screen.getByText(/二阶魔方在线求解器简介/)).toBeInTheDocument()
    expect(screen.queryByText(/Photo Solve|Manual Solve/i)).not.toBeInTheDocument()
  })
})
