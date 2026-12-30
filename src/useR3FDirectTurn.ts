import { useCallback, useEffect, useRef, useState } from 'react'
import {
  buildFloatingArrows,
  estimateAngularVelocity,
  matchDragOption,
  projectReleaseAngle,
  rubberbandAngle,
  type FloatingArrow,
  type TurnCandidate,
  type Vec2Tuple,
  type Vec3Tuple,
  type VelocitySample,
} from './directTurn'

export type StickerHitInfo = {
  stickerId: string
  surfacePoint: Vec3Tuple
  candidates: TurnCandidate[]
}

export type ProjectionBridgeApi = {
  project: (point: Vec3Tuple) => Vec2Tuple
  width: number
  height: number
}

export type UseR3FDirectTurnOptions = {
  enabled: boolean
  reducedMotion?: boolean
  onMove?: (move: string) => void | boolean | Promise<void>
  apiRef: React.MutableRefObject<ProjectionBridgeApi | null>
  shellRef: React.RefObject<HTMLDivElement | null>
  /** Optional ref to pass the live release angle into the subsequent turn animation. */
  carriedAngleRef?: React.MutableRefObject<{ layerKey: string; angle: number } | null>
}

/**
 * Unified hover-gizmo + 1:1 drag + momentum-snap + bounce-back controller
 * shared by MiniCube3D (2x2), Cube4443D (4x4), Cube5553D (5x5), and
 * PatternPuzzle3D (Pyraminx & Skewb).
 */
export function useR3FDirectTurn({
  enabled,
  reducedMotion = false,
  onMove,
  apiRef,
  shellRef,
  carriedAngleRef,
}: UseR3FDirectTurnOptions) {
  const [arrows, setArrows] = useState<FloatingArrow[]>([])
  const [hoveredStickerId, setHoveredStickerId] = useState<string | null>(null)
  const [hoveredGizmoMove, setHoveredGizmoMove] = useState<string | null>(null)
  const [activeDrag, setActiveDrag] = useState<{ layerKey: string; axis: Vec3Tuple } | null>(null)
  const [orbitLocked, setOrbitLocked] = useState(false)

  const liveAngleRef = useRef(0)
  const pinnedRef = useRef(false)
  const overGizmoRef = useRef(false)
  const leaveTimerRef = useRef<number | null>(null)
  const bounceRafRef = useRef<number | null>(null)

  const dragSessionRef = useRef<{
    pointerId: number
    pointerType: string
    startX: number
    startY: number
    moved: boolean
    hit: StickerHitInfo
    locked: TurnCandidate | null
    samples: VelocitySample[]
  } | null>(null)

  const clearLeaveTimer = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current)
      leaveTimerRef.current = null
    }
  }, [])

  const stopBounce = useCallback(() => {
    if (bounceRafRef.current !== null) {
      cancelAnimationFrame(bounceRafRef.current)
      bounceRafRef.current = null
    }
  }, [])

  const dismissGizmo = useCallback(() => {
    clearLeaveTimer()
    pinnedRef.current = false
    setHoveredStickerId(null)
    setHoveredGizmoMove(null)
    setArrows([])
  }, [clearLeaveTimer])

  const scheduleHideGizmo = useCallback(() => {
    clearLeaveTimer()
    leaveTimerRef.current = window.setTimeout(() => {
      if (!overGizmoRef.current && !pinnedRef.current) {
        setHoveredStickerId(null)
        setHoveredGizmoMove(null)
        setArrows([])
      }
    }, 140)
  }, [clearLeaveTimer])

  useEffect(() => () => {
    clearLeaveTimer()
    stopBounce()
  }, [clearLeaveTimer, stopBounce])

  const showGizmoForHit = useCallback(
    (hit: StickerHitInfo, pin: boolean) => {
      const api = apiRef.current
      if (!api || !hit.candidates.length) {
        if (!pin) scheduleHideGizmo()
        return
      }
      clearLeaveTimer()
      pinnedRef.current = pin
      const [ax, ay] = api.project(hit.surfacePoint)
      const radius = Math.max(36, Math.min(54, Math.min(api.width, api.height) * 0.135))
      const built = buildFloatingArrows(ax, ay, hit.candidates, radius, {
        width: api.width,
        height: api.height,
        padding: 26,
      })
      setHoveredStickerId(hit.stickerId)
      setArrows(built)
    },
    [apiRef, clearLeaveTimer, scheduleHideGizmo],
  )

  const runBounceBack = useCallback(
    (layerKey: string, axis: Vec3Tuple, fromAngle: number) => {
      stopBounce()
      if (reducedMotion || Math.abs(fromAngle) < 0.01) {
        liveAngleRef.current = 0
        setActiveDrag(null)
        return
      }
      setActiveDrag({ layerKey, axis })
      const started = performance.now()
      const duration = 220
      const tick = (now: number) => {
        const p = Math.min(1, Math.max(0, now - started) / duration)
        const eased = 1 - Math.pow(1 - p, 3)
        liveAngleRef.current = fromAngle * (1 - eased)
        if (p < 1) {
          bounceRafRef.current = requestAnimationFrame(tick)
        } else {
          liveAngleRef.current = 0
          bounceRafRef.current = null
          setActiveDrag(null)
        }
      }
      bounceRafRef.current = requestAnimationFrame(tick)
    },
    [reducedMotion, stopBounce],
  )

  const onStickerHover = useCallback(
    (hit: StickerHitInfo | null, pointerType: string) => {
      if (!enabled || dragSessionRef.current || activeDrag) return
      if (pointerType === 'touch') return
      if (!hit || !hit.candidates.length) {
        scheduleHideGizmo()
        return
      }
      showGizmoForHit(hit, false)
    },
    [enabled, activeDrag, scheduleHideGizmo, showGizmoForHit],
  )

  const onStickerPointerDown = useCallback(
    (hit: StickerHitInfo, nativeEvent: PointerEvent) => {
      if (!enabled || !onMove) return
      if (nativeEvent.button !== 0 || dragSessionRef.current) return
      if (!hit.candidates.length) return

      stopBounce()
      clearLeaveTimer()
      setOrbitLocked(true)
      shellRef.current?.setPointerCapture?.(nativeEvent.pointerId)
      dragSessionRef.current = {
        pointerId: nativeEvent.pointerId,
        pointerType: nativeEvent.pointerType || 'mouse',
        startX: nativeEvent.clientX,
        startY: nativeEvent.clientY,
        moved: false,
        hit,
        locked: null,
        samples: [{ timeMs: performance.now(), angle: 0 }],
      }
    },
    [enabled, onMove, stopBounce, clearLeaveTimer, shellRef],
  )

  const handleShellPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const session = dragSessionRef.current
      if (!session || e.pointerId !== session.pointerId) return
      const dx = e.clientX - session.startX
      const dy = e.clientY - session.startY
      if (!session.moved && Math.hypot(dx, dy) < 6) return
      session.moved = true

      if (arrows.length > 0) {
        pinnedRef.current = false
        setArrows([])
        setHoveredGizmoMove(null)
      }

      if (!session.locked) {
        const matched = matchDragOption(dx, dy, session.hit.candidates, 0.58)
        if (!matched) return
        session.locked = matched.candidate
        liveAngleRef.current = 0
        setActiveDrag({ layerKey: matched.candidate.layerKey, axis: matched.candidate.axis })
      }

      const cand = session.locked
      const width = Math.max(180, apiRef.current?.width ?? 360)
      const pixelsPerStep = Math.max(58, width * 0.24)
      const projPx = dx * cand.dir2D[0] + dy * cand.dir2D[1]
      const rawAngle = (projPx / pixelsPerStep) * cand.stepRad
      const angle = rubberbandAngle(rawAngle, cand.stepRad)
      liveAngleRef.current = angle
      session.samples.push({ timeMs: performance.now(), angle })
      if (session.samples.length > 8) session.samples.shift()
    },
    [apiRef, arrows.length],
  )

  const finishDragSession = useCallback(
    (pointerId: number, cancelled: boolean) => {
      const session = dragSessionRef.current
      if (!session || session.pointerId !== pointerId) return
      dragSessionRef.current = null
      setOrbitLocked(false)

      const { locked, moved, hit, samples, pointerType } = session
      const finalAngle = liveAngleRef.current

      if (cancelled) {
        if (locked) runBounceBack(locked.layerKey, locked.axis, finalAngle)
        else setActiveDrag(null)
        return
      }

      if (!moved) {
        if (pointerType === 'touch' || !arrows.length) {
          if (pinnedRef.current && hoveredStickerId === hit.stickerId) dismissGizmo()
          else showGizmoForHit(hit, true)
        }
        return
      }

      if (!locked) {
        setActiveDrag(null)
        return
      }

      const velocity = estimateAngularVelocity(samples)
      const decision = projectReleaseAngle(finalAngle, velocity, locked)
      if (decision.move && onMove) {
        if (carriedAngleRef) {
          carriedAngleRef.current = { layerKey: locked.layerKey, angle: finalAngle }
        }
        const res = onMove(decision.move)
        if (res === false) {
          if (carriedAngleRef) carriedAngleRef.current = null
          runBounceBack(locked.layerKey, locked.axis, finalAngle)
        } else {
          liveAngleRef.current = 0
          setActiveDrag(null)
        }
      } else {
        runBounceBack(locked.layerKey, locked.axis, finalAngle)
      }
    },
    [
      arrows.length,
      carriedAngleRef,
      dismissGizmo,
      hoveredStickerId,
      onMove,
      runBounceBack,
      showGizmoForHit,
    ],
  )

  const triggerMoveFromGizmo = useCallback(
    (move: string) => {
      if (!enabled || !onMove) return
      dismissGizmo()
      onMove(move)
    },
    [dismissGizmo, enabled, onMove],
  )

  return {
    arrows: enabled ? arrows : [],
    hoveredStickerId: enabled ? hoveredStickerId : null,
    hoveredGizmoMove: enabled ? hoveredGizmoMove : null,
    setHoveredGizmoMove,
    activeDrag: enabled ? activeDrag : null,
    liveAngleRef,
    orbitLocked: enabled && orbitLocked,
    dismissGizmo,
    scheduleHideGizmo,
    onStickerHover,
    onStickerPointerDown,
    triggerMoveFromGizmo,
    shellHandlers: {
      onPointerMove: handleShellPointerMove,
      onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => finishDragSession(e.pointerId, false),
      onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => finishDragSession(e.pointerId, true),
      onPointerLeave: () => {
        if (!dragSessionRef.current) {
          overGizmoRef.current = false
          scheduleHideGizmo()
        }
      },
    },
    gizmoHandlers: {
      onPointerEnterGizmo: () => {
        overGizmoRef.current = true
        clearLeaveTimer()
      },
      onPointerLeaveGizmo: () => {
        overGizmoRef.current = false
        scheduleHideGizmo()
      },
    },
  }
}
