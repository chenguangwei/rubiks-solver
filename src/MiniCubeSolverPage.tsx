import { useEffect, useMemo, useState } from 'react'
import { FACES } from './cube'
import CameraScanner from './CameraScanner'
import { MiniCube3D } from './MiniCube3D'
import { useI18n } from './i18n'
import {
  miniCubeStateFingerprint,
  miniCubeStickersForState,
  stateFrom2x2Facelets,
} from './miniCubeMapping'
import { cube222Adapter } from './puzzles/222'
import type { CubingPatternState } from './puzzles/cubingPattern'
import { msg, msgKey, rawMsg, translateMessage } from './solverText'
import type { SolverMessage } from './solverText'
import { PuzzleKey } from './PuzzleCue'
import { PuzzleStage } from './PuzzleStage'

type MiniCubeStatus =
  | 'loading'
  | 'ready'
  | 'scrambling'
  | 'solving'
  | 'solution'
  | 'solved'
  | 'error'

const PLAYBACK_MS = 700
const PUZZLE_VALUE = msgKey('practice.short.222')

function invertMove(move: string): string {
  if (move.endsWith("'")) return move.slice(0, -1)
  if (move.endsWith('2')) return move
  return `${move}'`
}

export function MiniCubeSolverPage() {
  const { t } = useI18n()
  const [state, setState] = useState<CubingPatternState | null>(null)
  const [moves, setMoves] = useState<string[] | null>(null)
  const [solutionStates, setSolutionStates] = useState<CubingPatternState[]>([])
  const [stepIndex, setStepIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)
  const [playbackTurnMove, setPlaybackTurnMove] = useState<string | null>(null)
  const [manualActive, setManualActive] = useState(false)
  const [manualMoves, setManualMoves] = useState<string[]>([])
  const [status, setStatus] = useState<MiniCubeStatus>('loading')
  const [message, setMessage] = useState<SolverMessage>(() =>
    msg('practice.message.preparing', { puzzle: PUZZLE_VALUE }),
  )
  const [showScanner, setShowScanner] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let mounted = true
    cube222Adapter
      .init()
      .then(() => {
        if (!mounted) return
        setState(cube222Adapter.solvedState())
        setSolutionStates([])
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
  const stickers = useMemo(() => miniCubeStickersForState(displayState), [displayState])
  const fingerprint = useMemo(() => miniCubeStateFingerprint(displayState), [displayState])
  const canSolve = !!state && !busy && status !== 'loading'
  const canManualMove = !!state && !busy && status !== 'loading'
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
      setPlaybackTurnMove(invertMove(moves[clamped] ?? ''))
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
      const nextState = await cube222Adapter.randomState()
      setState(nextState)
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
    const result = stateFrom2x2Facelets(facelets)
    setShowScanner(false)
    if (!result.ok) {
      setStatus('error')
      setMessage(rawMsg(result.reason))
      return
    }
    setState(result.state)
    clearSolution()
    setManualActive(false)
    setManualMoves([])
    setStatus('ready')
    setMessage(msg('practice.message.photoComplete', { puzzle: PUZZLE_VALUE }))
  }

  function handleManualSolveStart() {
    if (!state || status === 'loading') return
    clearSolution()
    setManualActive(true)
    setStatus('ready')
    setMessage(msg('practice.message.manualActive.face', { puzzle: PUZZLE_VALUE }))
  }

  async function handleManualMove(move: string) {
    if (!state || !canManualMove) return
    setBusy(true)
    clearSolution()
    setPlaybackTurnMove(move)
    setMessage(msg('practice.message.applying', { move }))
    try {
      const nextState = await cube222Adapter.applyMoves(state, move)
      const solved = await cube222Adapter.isSolved(nextState)
      setState(nextState)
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
    if (!state || !canManualMove || !manualMoves.length) return
    const last = manualMoves[manualMoves.length - 1]
    const inverse = invertMove(last)
    setBusy(true)
    clearSolution()
    setPlaybackTurnMove(inverse)
    setMessage(msg('practice.message.applying', { move: inverse }))
    try {
      const nextState = await cube222Adapter.applyMoves(state, inverse)
      const solved = await cube222Adapter.isSolved(nextState)
      setState(nextState)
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
    if (!state) return
    setBusy(true)
    setStatus('solving')
    clearSolution()
    setManualActive(false)
    setMessage(msg('practice.message.solving', { puzzle: PUZZLE_VALUE }))
    try {
      const solution = await cube222Adapter.solve(state)
      const states: CubingPatternState[] = [state]
      let cursor = state
      for (const move of solution) {
        cursor = await cube222Adapter.applyMoves(cursor, move)
        states.push(cursor)
      }
      const solvedState = states[states.length - 1] ?? state
      const verified = await cube222Adapter.isSolved(solvedState)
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
    setState(cube222Adapter.solvedState())
    clearSolution()
    setManualActive(false)
    setManualMoves([])
    setStatus('ready')
    setMessage(msg('practice.message.ready', { puzzle: PUZZLE_VALUE }))
  }

  return (
    <>
      {showScanner && (
        <CameraScanner gridSize={2} onComplete={handleScannerComplete} onCancel={() => setShowScanner(false)} />
      )}
      <PuzzleStage puzzle="222" status={status} message={messageText} busy={busy}
        fingerprint={fingerprint} onScramble={handleRandomScramble} onReset={handleReset}
        stickers={stickers} onPhoto={handlePhotoSolve}
        manual={{
          active: manualActive, enabled: canManualMove, start: handleManualSolveStart, onUndo: handleUndoMove, history: manualMoves,
          controls: FACES.map(move => (
            <PuzzleKey key={move} puzzle="222" move={move} disabled={!canManualMove} onMove={handleManualMove} />
          )),
        }}
        solution={{
          enabled: canSolve, solve: handleSolve, moves, step: stepIndex, go: setPlaybackStep,
          playing: autoPlay, play: setAutoPlay,
        }}>
        <MiniCube3D
          state={displayState}
          turnMove={playbackTurnMove}
          onMove={!moves?.length && canManualMove ? handleManualMove : undefined}
        />
      </PuzzleStage>
    </>
  )
}
