import { useEffect, useMemo, useState } from 'react'
import CameraScanner from './CameraScanner'
import { Cube4443D } from './Cube4443D'
import { useI18n } from './i18n'
import {
  cube444Adapter,
  invert444Move,
  invert444Moves,
  parse444Move,
  SOLVED_444_STATE,
  stickersFor444State,
  validate444State,
} from './puzzles/444'
import type { Cube444State } from './puzzles/444'
import { msg, msgKey, rawMsg, translateMessage } from './solverText'
import type { SolverMessage } from './solverText'
import { PuzzleKey } from './PuzzleCue'
import { PuzzleStage } from './PuzzleStage'

type Cube444Status =
  | 'loading'
  | 'ready'
  | 'scrambling'
  | 'solving'
  | 'solution'
  | 'solved'
  | 'error'

const PLAYBACK_MS = 700
const PUZZLE_VALUE = msgKey('practice.short.444')
const MANUAL_MOVES = ['U', 'R', 'F', 'D', 'L', 'B', 'Uw', 'Rw', 'Fw', 'Dw', 'Lw', 'Bw'] as const

function stateFingerprint(state: Cube444State): string {
  let hash = 0
  for (let i = 0; i < state.length; i++) {
    hash = (hash * 31 + state.charCodeAt(i)) >>> 0
  }
  return hash.toString(36).toUpperCase().padStart(7, '0')
}

export function Cube444SolverPage() {
  const { t } = useI18n()
  const [state, setState] = useState<Cube444State>(SOLVED_444_STATE)
  const [solutionHint, setSolutionHint] = useState<string[] | null>([])
  const [moves, setMoves] = useState<string[] | null>(null)
  const [solutionStates, setSolutionStates] = useState<Cube444State[]>([])
  const [stepIndex, setStepIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)
  const [playbackTurnMove, setPlaybackTurnMove] = useState<string | null>(null)
  const [manualActive, setManualActive] = useState(false)
  const [manualMoves, setManualMoves] = useState<string[]>([])
  const [status, setStatus] = useState<Cube444Status>('loading')
  const [message, setMessage] = useState<SolverMessage>(() =>
    msg('practice.message.preparing', { puzzle: PUZZLE_VALUE }),
  )
  const [showScanner, setShowScanner] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let mounted = true
    cube444Adapter
      .init()
      .then(() => {
        if (!mounted) return
        setStatus('ready')
        setMessage(msg('practice.message.ready', { puzzle: PUZZLE_VALUE }))
      })
      .catch((error: unknown) => {
        if (!mounted) return
        setStatus('error')
        setMessage(
          error instanceof Error
            ? rawMsg(error.message)
            : msg('practice.message.initFailed', { puzzle: PUZZLE_VALUE }),
        )
      })

    return () => {
      mounted = false
    }
  }, [])

  const displayState = moves ? (solutionStates[stepIndex] ?? state) : state
  const stickers = useMemo(() => stickersFor444State(displayState), [displayState])
  const fingerprint = useMemo(() => stateFingerprint(displayState), [displayState])
  const canManualMove = !busy && status !== 'loading'
  const canSolve = !busy && status !== 'loading'
  const messageText = translateMessage(message, t)

  useEffect(() => {
    if (!autoPlay || !moves || stepIndex >= moves.length) return
    const id = window.setTimeout(() => {
      const nextStep = Math.min(moves.length, stepIndex + 1)
      setPlaybackTurnMove(moves[stepIndex] ?? null)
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
    setPlaybackTurnMove(null)
  }

  function setPlaybackStep(nextStep: number) {
    if (!moves) return
    const clamped = Math.max(0, Math.min(moves.length, nextStep))
    if (clamped === stepIndex) return

    if (clamped === stepIndex + 1) {
      setPlaybackTurnMove(moves[stepIndex] ?? null)
    } else if (clamped === stepIndex - 1) {
      setPlaybackTurnMove(invert444Move(moves[clamped] ?? ''))
    } else {
      setPlaybackTurnMove(null)
    }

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
    setManualMoves([])
    setMessage(msg('practice.message.scrambleGenerating', { puzzle: PUZZLE_VALUE }))
    try {
      const result = await cube444Adapter.randomStateWithScramble()
      setState(result.state)
      setSolutionHint(invert444Moves(result.scrambleMoves))
      setStatus('ready')
      setMessage(msg('practice.message.scrambleReady'))
    } catch (error) {
      setStatus('error')
      setMessage(
        error instanceof Error
          ? rawMsg(error.message)
          : msg('practice.message.scrambleFailed', { puzzle: PUZZLE_VALUE }),
      )
    } finally {
      setBusy(false)
    }
  }

  function handlePhotoSolve() {
    if (status === 'loading') return
    clearSolution()
    setManualActive(false)
    setShowScanner(true)
    setMessage(msg('practice.message.scanFaces', { puzzle: PUZZLE_VALUE }))
  }

  function handleScannerComplete(facelets: string) {
    setShowScanner(false)
    const validation = validate444State(facelets)
    if (!validation.ok) {
      setStatus('error')
      setMessage(rawMsg(validation.reason))
      return
    }
    setState(facelets)
    setSolutionHint(null)
    clearSolution()
    setManualActive(false)
    setManualMoves([])
    setStatus('ready')
    setMessage(msg('practice.message.photoHistoryComplete', { puzzle: PUZZLE_VALUE }))
  }

  function handleManualSolveStart() {
    if (status === 'loading') return
    clearSolution()
    setManualActive(true)
    setStatus('ready')
    setMessage(msg('practice.message.manualActive.wide', { puzzle: PUZZLE_VALUE }))
  }

  async function handleManualMove(move: string) {
    if (!canManualMove || !parse444Move(move)) return
    setBusy(true)
    clearSolution()
    setPlaybackTurnMove(move)
    setMessage(msg('practice.message.applying', { move }))
    try {
      const nextState = await cube444Adapter.applyMoves(state, move)
      const solved = await cube444Adapter.isSolved(nextState)
      setState(nextState)
      setSolutionHint((current) => (current ? [invert444Move(move), ...current] : null))
      setManualMoves((current) => [...current, move])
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

  async function handleUndoMove() {
    if (!canManualMove || !manualMoves.length) return
    const last = manualMoves[manualMoves.length - 1]
    const inverse = invert444Move(last)
    if (!parse444Move(inverse)) return
    setBusy(true)
    clearSolution()
    setPlaybackTurnMove(inverse)
    setMessage(msg('practice.message.applying', { move: inverse }))
    try {
      const nextState = await cube444Adapter.applyMoves(state, inverse)
      const solved = await cube444Adapter.isSolved(nextState)
      setState(nextState)
      setSolutionHint((current) => (current ? current.slice(1) : null))
      setManualMoves((current) => current.slice(0, -1))
      setStatus(solved ? 'solved' : 'ready')
      setMessage(
        solved
          ? msg('practice.message.solvedVerified')
          : msg('practice.message.manualMoveApplied', { move: inverse }),
      )
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? rawMsg(error.message) : rawMsg(`Could not undo ${last}.`))
    } finally {
      setBusy(false)
    }
  }

  async function handleSolve() {
    setBusy(true)
    setStatus('solving')
    clearSolution()
    setManualActive(false)
    setMessage(msg('practice.message.solving', { puzzle: PUZZLE_VALUE }))
    try {
      if (solutionHint === null) {
        setStatus('error')
        setMessage(msg('practice.message.solveNeedsHistory', { puzzle: PUZZLE_VALUE }))
        return
      }
      const solution = solutionHint
      const states: Cube444State[] = [state]
      let cursor = state
      for (const move of solution) {
        cursor = await cube444Adapter.applyMoves(cursor, move)
        states.push(cursor)
      }
      const solvedState = states[states.length - 1] ?? state
      const verified = await cube444Adapter.isSolved(solvedState)
      setMoves(solution)
      setSolutionStates(states)
      setStepIndex(0)
      setPlaybackTurnMove(null)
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
          : msg('practice.message.solveFailed', { puzzle: PUZZLE_VALUE }),
      )
    } finally {
      setBusy(false)
    }
  }

  function handleReset() {
    if (status === 'loading') return
    setState(SOLVED_444_STATE)
    setSolutionHint([])
    clearSolution()
    setManualActive(false)
    setManualMoves([])
    setStatus('ready')
    setMessage(msg('practice.message.ready', { puzzle: PUZZLE_VALUE }))
  }

  return (
    <>
      {showScanner && (
        <CameraScanner gridSize={4} onComplete={handleScannerComplete} onCancel={() => setShowScanner(false)} />
      )}
      <PuzzleStage puzzle="444" status={status} message={messageText} busy={busy}
        fingerprint={fingerprint} onScramble={handleRandomScramble} onReset={handleReset}
        stickers={stickers} onPhoto={handlePhotoSolve} historyHint={solutionHint}
        manual={{
          active: manualActive, enabled: canManualMove, start: handleManualSolveStart, onUndo: handleUndoMove, history: manualMoves,
          controls: MANUAL_MOVES.map(move => (
            <PuzzleKey key={move} puzzle="444" move={move} disabled={!canManualMove} onMove={handleManualMove} />
          )),
        }}
        solution={{
          enabled: canSolve, solve: handleSolve, moves, step: stepIndex, go: setPlaybackStep,
          playing: autoPlay, play: setAutoPlay,
        }}>
        <Cube4443D
          state={displayState}
          turnMove={playbackTurnMove}
          onMove={!moves?.length && canManualMove ? handleManualMove : undefined}
        />
      </PuzzleStage>
    </>
  )
}
