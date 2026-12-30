import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from './i18n'
import { invertMove, invertMoves } from './puzzles/alg'
import { getPuzzleDefinition } from './puzzles/catalog'
import { pyraminxAdapter } from './puzzles/pyraminx'
import { skewbAdapter } from './puzzles/skewb'
import type { CubingPatternAdapter, CubingPatternState } from './puzzles/cubingPattern'
import type { PuzzleDefinition } from './puzzles/types'
import { msg, msgKey, rawMsg, translateMessage } from './solverText'
import type { SolverMessage } from './solverText'
import { PuzzleKey } from './PuzzleCue'
import { PuzzleStage } from './PuzzleStage'

type PatternPuzzleStatus =
  | 'loading'
  | 'ready'
  | 'scrambling'
  | 'solving'
  | 'solution'
  | 'solved'
  | 'error'

type PatternPuzzleSolverPageProps = {
  adapter: CubingPatternAdapter
  definition: PuzzleDefinition
  manualMoves: readonly string[]
}

const PLAYBACK_MS = 700
const TWISTY_PUZZLE_IDS = new Set(['pyraminx', 'skewb'])

type TwistyPracticePuzzleId = 'pyraminx' | 'skewb'

export function PatternSolver({ puzzle }: { puzzle: TwistyPracticePuzzleId }) {
  const moves = ['U', "U'", 'R', "R'", 'L', "L'", 'B', "B'"]
  return (
    <PatternPuzzleSolverPage
      adapter={puzzle === 'pyraminx' ? pyraminxAdapter : skewbAdapter}
      definition={getPuzzleDefinition(puzzle)}
      manualMoves={puzzle === 'pyraminx' ? [...moves, ...moves.map(move => move.toLowerCase())] : moves}
    />
  )
}

type TwistyPlayerElement = HTMLElement & {
  alg: string
  experimentalSetupAlg: string
  experimentalSetupAnchor: 'start' | 'end'
  pause: () => void
  play: () => void
  jumpToStart: (options?: { flash: boolean }) => void
}

function isTwistyPracticePuzzle(id: string): id is TwistyPracticePuzzleId {
  return TWISTY_PUZZLE_IDS.has(id)
}

function stateFingerprint(state: CubingPatternState | null): string {
  if (!state) return 'loading'
  const serialized = JSON.stringify(state.patternData)
  let hash = 0
  for (let i = 0; i < serialized.length; i++) {
    hash = (hash * 31 + serialized.charCodeAt(i)) >>> 0
  }
  return hash.toString(36).toUpperCase().padStart(7, '0')
}

function PatternPuzzlePlayer({
  definition,
  displayName,
  setupMoves,
  solutionMoves,
  stepIndex,
  autoPlay,
  currentMove,
}: {
  definition: PuzzleDefinition
  displayName: string
  setupMoves: readonly string[]
  solutionMoves: readonly string[] | null
  stepIndex: number
  autoPlay: boolean
  currentMove: string | null
}) {
  const { t } = useI18n()
  const hostRef = useRef<HTMLDivElement | null>(null)
  const playerRef = useRef<TwistyPlayerElement | null>(null)
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading')
  const completedSolutionMoves = solutionMoves?.slice(0, stepIndex) ?? []
  const visualSetupMoves = [...setupMoves, ...completedSolutionMoves]
  const setupAlg = visualSetupMoves.join(' ')
  const visibleAlg = currentMove ?? ''
  const dataSetupMoves = setupMoves.join(' ')
  const puzzleId = isTwistyPracticePuzzle(definition.id) ? definition.id : 'pyraminx'

  useEffect(() => {
    const host = hostRef.current
    if (!host || import.meta.env.MODE === 'test') return
    const target = host

    let cancelled = false

    async function mountTwistyPlayer() {
      const { TwistyPlayer } = await import('cubing/twisty')
      if (cancelled) return

      const mounted = new TwistyPlayer({
        puzzle: puzzleId,
        visualization: '3D',
        background: 'none',
        controlPanel: 'none',
        hintFacelets: 'none',
        experimentalSetupAnchor: 'start',
        cameraLatitude: definition.id === 'pyraminx' ? 28 : 22,
        cameraLongitude: definition.id === 'pyraminx' ? 32 : 38,
        cameraDistance: definition.id === 'pyraminx' ? 6 : 6.25,
      }) as TwistyPlayerElement

      mounted.classList.add('pattern-twisty-player-element')
      target.replaceChildren(mounted)
      // The dynamic import may finish after a scramble or a view reset.
      // Reapply the latest setup as soon as the player exists.
      playerRef.current = mounted
      setPhase('ready')
    }

    void mountTwistyPlayer().catch(() => {
      if (!cancelled) setPhase('error')
    })

    return () => {
      cancelled = true
      playerRef.current?.pause()
      playerRef.current?.remove()
      playerRef.current = null
    }
  }, [definition.id, puzzleId])

  useEffect(() => {
    const player = playerRef.current
    if (!player) return

    player.pause()
    player.experimentalSetupAlg = setupAlg
    player.experimentalSetupAnchor = 'start'
    player.alg = visibleAlg
    player.jumpToStart({ flash: false })
    if (autoPlay && visibleAlg) player.play()
  }, [phase, autoPlay, setupAlg, visibleAlg])

  return (
    <div
      className={`pattern-puzzle-player pattern-puzzle-player-${definition.id}`}
      aria-label={`${displayName} interactive puzzle preview`}
      data-puzzle={puzzleId}
      data-setup-moves={dataSetupMoves}
      data-display-setup-moves={setupAlg}
      data-current-move={visibleAlg}
    >
      <div ref={hostRef} className="pattern-twisty-host" aria-hidden="true" />
      {phase !== 'ready' && <span className="puzzle-placeholder">
        {phase === 'error' ? t('practice.message.initFailed', { puzzle: displayName }) : t('practice.status.loading')}
      </span>}
    </div>
  )
}

export function PatternPuzzleSolverPage({
  adapter,
  definition,
  manualMoves,
}: PatternPuzzleSolverPageProps) {
  const { t } = useI18n()
  const puzzleValue = useMemo(() => msgKey(`practice.short.${definition.id}`), [definition.id])
  const displayName = t(`practice.display.${definition.id}`)
  const [state, setState] = useState<CubingPatternState | null>(null)
  const [solutionHint, setSolutionHint] = useState<string[] | null>(
    definition.capabilities.solveScope === 'known-history' ? [] : null,
  )
  const [moves, setMoves] = useState<string[] | null>(null)
  const [solutionStates, setSolutionStates] = useState<CubingPatternState[]>([])
  const [stepIndex, setStepIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)
  const [manualActive, setManualActive] = useState(false)
  const [manualHistory, setManualHistory] = useState<string[]>([])
  const [setupMoves, setSetupMoves] = useState<string[]>([])
  const [status, setStatus] = useState<PatternPuzzleStatus>('loading')
  const [message, setMessage] = useState<SolverMessage>(() =>
    msg('practice.message.preparing', { puzzle: puzzleValue }),
  )
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let mounted = true
    adapter
      .init()
      .then(() => {
        if (!mounted) return
        setState(adapter.solvedState())
        setStatus('ready')
        setMessage(msg('practice.message.ready', { puzzle: puzzleValue }))
      })
      .catch((error: unknown) => {
        if (!mounted) return
        setStatus('error')
        setMessage(
          error instanceof Error
            ? rawMsg(error.message)
            : msg('practice.message.initFailed', { puzzle: puzzleValue }),
        )
      })

    return () => {
      mounted = false
    }
  }, [adapter, puzzleValue])

  const displayState = moves ? (solutionStates[stepIndex] ?? state) : state
  const fingerprint = useMemo(() => stateFingerprint(displayState), [displayState])
  const canManualMove = !!state && !busy && status !== 'loading'
  const canSolve =
    !!state &&
    !busy &&
    status !== 'loading' &&
    (definition.capabilities.solveScope !== 'known-history' || solutionHint !== null)
  const currentMove = moves && stepIndex < moves.length ? moves[stepIndex] : null
  const messageText = translateMessage(message, t)

  useEffect(() => {
    if (!autoPlay || !moves || stepIndex >= moves.length) return
    const id = window.setTimeout(() => {
      const nextStep = Math.min(moves.length, stepIndex + 1)
      setStepIndex(nextStep)
      if (nextStep >= moves.length) {
        setAutoPlay(false)
        setStatus('solved')
        setMessage(msg('practice.message.solvedVerified'))
      }
    }, PLAYBACK_MS)
    return () => window.clearTimeout(id)
  }, [autoPlay, moves, stepIndex])

  function clearSolution() {
    setMoves(null)
    setSolutionStates([])
    setStepIndex(0)
    setAutoPlay(false)
  }

  function setPlaybackStep(nextStep: number) {
    if (!moves) return
    const clamped = Math.max(0, Math.min(moves.length, nextStep))
    setStepIndex(clamped)
    if (clamped >= moves.length) {
      setAutoPlay(false)
      setStatus('solved')
      setMessage(msg('practice.message.solvedVerified'))
    } else {
      setStatus('solution')
      setMessage(msg('practice.message.solutionReady'))
    }
  }

  async function handleRandomScramble() {
    setBusy(true)
    setStatus('scrambling')
    clearSolution()
    setManualActive(false)
    setManualHistory([])
    setMessage(msg('practice.message.scrambleGenerating', { puzzle: puzzleValue }))
    try {
      const result = await adapter.randomStateWithScramble()
      setState(result.state)
      setSetupMoves(result.scrambleMoves)
      setSolutionHint(
        definition.capabilities.solveScope === 'known-history'
          ? invertMoves(result.scrambleMoves)
          : null,
      )
      setStatus('ready')
      setMessage(msg('practice.message.scrambleReady'))
    } catch (error) {
      setStatus('error')
      setMessage(
        error instanceof Error
          ? rawMsg(error.message)
          : msg('practice.message.scrambleFailed', { puzzle: puzzleValue }),
      )
    } finally {
      setBusy(false)
    }
  }

  function handleManualSolveStart() {
    if (!state || status === 'loading') return
    clearSolution()
    setManualActive(true)
    setStatus('ready')
    setMessage(msg(`practice.notation.${definition.id}`))
  }

  async function handleManualMove(move: string) {
    if (!state || !canManualMove) return
    setBusy(true)
    clearSolution()
    setManualActive(true)
    setMessage(msg('practice.message.applying', { move }))
    try {
      const nextState = await adapter.applyMoves(state, move)
      const solved = await adapter.isSolved(nextState)
      setState(nextState)
      setSetupMoves((current) => [...current, move])
      setSolutionHint((current) =>
        definition.capabilities.solveScope === 'known-history' && current
          ? [invertMove(move), ...current]
          : current,
      )
      setManualHistory((current) => [...current, move])
      setStatus(solved ? 'solved' : 'ready')
      setMessage(
        solved
          ? msg('practice.message.solvedVerified')
          : msg('practice.message.manualMoveApplied', { move }),
      )
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? rawMsg(error.message) : rawMsg(`Could not apply ${move}.`))
    } finally {
      setBusy(false)
    }
  }

  async function handleSolve() {
    if (!state) return
    setBusy(true)
    setStatus('solving')
    clearSolution()
    setManualActive(false)
    setMessage(msg('practice.message.solving', { puzzle: puzzleValue }))
    try {
      const solution =
        definition.capabilities.solveScope === 'known-history'
          ? solutionHint ?? []
          : await adapter.solve(state)
      const states: CubingPatternState[] = [state]
      let cursor = state
      for (const move of solution) {
        cursor = await adapter.applyMoves(cursor, move)
        states.push(cursor)
      }
      const solvedState = states[states.length - 1] ?? state
      const verified = await adapter.isSolved(solvedState)
      setMoves(solution)
      setSolutionStates(states)
      setStepIndex(0)
      setStatus(verified ? (solution.length > 0 ? 'solution' : 'solved') : 'error')
      setMessage(
        verified
          ? solution.length > 0
            ? msg('practice.message.solutionReady')
            : msg('practice.message.solvedVerified')
          : msg('practice.message.solutionDidNotVerify'),
      )
    } catch (error) {
      setStatus('error')
      setMessage(
        error instanceof Error
          ? rawMsg(error.message)
          : msg('practice.message.solveFailed', { puzzle: puzzleValue }),
      )
    } finally {
      setBusy(false)
    }
  }

  function handleReset() {
    if (status === 'loading') return
    setState(adapter.solvedState())
    setSolutionHint(definition.capabilities.solveScope === 'known-history' ? [] : null)
    setSetupMoves([])
    clearSolution()
    setManualActive(false)
    setManualHistory([])
    setStatus('ready')
    setMessage(msg('practice.message.ready', { puzzle: puzzleValue }))
  }

  return (
    <PuzzleStage puzzle={definition.id} status={status} message={messageText} busy={busy}
      fingerprint={fingerprint} onScramble={handleRandomScramble} onReset={handleReset}
      manual={{
        active: manualActive, enabled: canManualMove, start: handleManualSolveStart, history: manualHistory,
        controls: manualMoves.map(move => (
          <PuzzleKey key={move} puzzle={definition.id} move={move} disabled={!canManualMove} onMove={handleManualMove} />
        )),
      }}
      solution={{
        enabled: canSolve, solve: handleSolve, moves, step: stepIndex, go: setPlaybackStep,
        playing: autoPlay, play: setAutoPlay,
      }}>
      <PatternPuzzlePlayer definition={definition} displayName={displayName} setupMoves={setupMoves}
        solutionMoves={moves} stepIndex={stepIndex} autoPlay={autoPlay} currentMove={currentMove} />
    </PuzzleStage>
  )
}
