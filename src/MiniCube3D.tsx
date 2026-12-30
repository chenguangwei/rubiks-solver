import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { FACE_COLORS } from './cube'
import type { Face } from './cube'
import { DirectGizmo } from './DirectGizmo'
import { nxnTurnCandidates, type Vec3Tuple } from './directTurn'
import {
  MINI_CUBE_CORNER_POSITIONS,
  miniCubeCornerColorsByPosition,
  miniCubeCubieOnMoveFace,
  miniCubeStateFingerprint,
  miniCubeTurnAngleRad,
  miniCubeTurnAxis,
} from './miniCubeMapping'
import type { MiniVec3 } from './miniCubeMapping'
import { parseMove } from './moves'
import type { CubingPatternState } from './puzzles/cubingPattern'
import { DirectProjectionBridge, LiveRotatingGroup } from './r3fDirectControl'
import { useR3FDirectTurn, type ProjectionBridgeApi, type StickerHitInfo } from './useR3FDirectTurn'

type VisibleFace = 'top' | 'front' | 'right'

const INTERIOR_COLOR = '#111827'
const CUBIE_SIZE = 0.98
const POSITION_SCALE = 0.53

const MATERIAL_FACES: readonly Face[] = ['R', 'L', 'U', 'D', 'F', 'B']
const FACE_NORMALS: Record<Face, Vec3Tuple> = {
  R: [1, 0, 0],
  L: [-1, 0, 0],
  U: [0, 1, 0],
  D: [0, -1, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
}

function visibleFaceStickers(state: CubingPatternState | null): Record<VisibleFace, Face[]> {
  const colors = miniCubeCornerColorsByPosition(state)
  const facelet = (position: number, face: Face) => colors[position][face] ?? face

  return {
    top: [facelet(2, 'U'), facelet(1, 'U'), facelet(3, 'U'), facelet(0, 'U')],
    front: [facelet(3, 'F'), facelet(0, 'F'), facelet(7, 'F'), facelet(4, 'F')],
    right: [facelet(0, 'R'), facelet(1, 'R'), facelet(4, 'R'), facelet(5, 'R')],
  }
}

type MiniCubie = {
  key: string
  position: MiniVec3
  colors: Partial<Record<Face, Face>>
}

function buildCubies(state: CubingPatternState | null): MiniCubie[] {
  const colors = miniCubeCornerColorsByPosition(state)
  return MINI_CUBE_CORNER_POSITIONS.map((position, index) => ({
    key: `${position.join(',')}-${index}`,
    position,
    colors: colors[index] ?? {},
  }))
}

function CubieMesh({
  cubie,
  hoveredStickerId,
  layerHighlighted,
  onStickerHover,
  onStickerDown,
}: {
  cubie: MiniCubie
  hoveredStickerId?: string | null
  layerHighlighted?: boolean
  onStickerHover?: (cubie: MiniCubie, face: Face, pointerType: string) => void
  onStickerDown?: (cubie: MiniCubie, face: Face, nativeEvent: PointerEvent) => void
}) {
  const [x, y, z] = cubie.position

  const faceFromEvent = (e: ThreeEvent<PointerEvent>): Face | null => {
    if (e.faceIndex == null) return null
    const face = MATERIAL_FACES[Math.floor(e.faceIndex / 2)]
    return face && cubie.colors[face] ? face : null
  }

  return (
    <mesh
      position={[x * POSITION_SCALE, y * POSITION_SCALE, z * POSITION_SCALE]}
      onPointerOver={e => {
        const face = faceFromEvent(e)
        if (!face) return
        e.stopPropagation()
        onStickerHover?.(cubie, face, e.nativeEvent.pointerType || 'mouse')
      }}
      onPointerMove={e => {
        const face = faceFromEvent(e)
        if (!face) return
        e.stopPropagation()
        onStickerHover?.(cubie, face, e.nativeEvent.pointerType || 'mouse')
      }}
      onPointerDown={e => {
        if (e.button !== 0 || !onStickerDown) return
        const face = faceFromEvent(e)
        if (!face) return
        e.stopPropagation()
        onStickerDown(cubie, face, e.nativeEvent)
      }}
    >
      <boxGeometry args={[CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE]} />
      {MATERIAL_FACES.map((face, index) => {
        const colorFace = cubie.colors[face]
        const stickerId = `${cubie.key}:${face}`
        const isHovered = hoveredStickerId === stickerId
        const emissive =
          colorFace && layerHighlighted
            ? '#ffcf33'
            : colorFace && isHovered
              ? '#ffffff'
              : '#000000'
        const emissiveIntensity = colorFace && layerHighlighted ? 0.28 : colorFace && isHovered ? 0.16 : 0
        return (
          <meshStandardMaterial
            key={face}
            attach={`material-${index}`}
            color={colorFace ? FACE_COLORS[colorFace] : INTERIOR_COLOR}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            roughness={0.48}
            metalness={0.04}
          />
        )
      })}
    </mesh>
  )
}

type MiniTurn = {
  face: Face
  axis: 'x' | 'y' | 'z'
  startAngle: number
  angle: number
  startState: CubingPatternState
  endState: CubingPatternState
  durationMs: number
}

function RotatingLayer({
  turn,
  onDone,
}: {
  turn: MiniTurn
  onDone: () => void
}) {
  const groupRef = useRef<Group>(null)
  const startedAt = useRef<number | null>(null)
  const doneRef = useRef(false)

  useFrame(() => {
    const group = groupRef.current
    if (!group) return
    const now = performance.now()
    startedAt.current ??= now
    const t = Math.min(1, (now - startedAt.current) / turn.durationMs)
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
    const angle = turn.startAngle + (turn.angle - turn.startAngle) * eased
    group.rotation.x = turn.axis === 'x' ? angle : 0
    group.rotation.y = turn.axis === 'y' ? angle : 0
    group.rotation.z = turn.axis === 'z' ? angle : 0
    if (t >= 1 && !doneRef.current) {
      doneRef.current = true
      onDone()
    }
  })

  const cubies = buildCubies(turn.startState).filter((cubie) =>
    miniCubeCubieOnMoveFace(turn.face, cubie.position),
  )

  return (
    <group ref={groupRef}>
      {cubies.map((cubie) => (
        <CubieMesh key={cubie.key} cubie={cubie} />
      ))}
    </group>
  )
}

function MiniCubeScene({
  state,
  turnMove,
  reducedMotion,
  apiRef,
  orbitRef,
  orbitLocked,
  onOrbitMove,
  hoveredStickerId,
  hoveredLayerFace,
  activeDrag,
  liveAngleRef,
  carriedAngleRef,
  onStickerHover,
  onStickerDown,
}: {
  state: CubingPatternState | null
  turnMove: string | null
  reducedMotion: boolean
  apiRef: React.MutableRefObject<ProjectionBridgeApi | null>
  orbitRef: React.RefObject<OrbitControlsImpl | null>
  orbitLocked: boolean
  onOrbitMove: () => void
  hoveredStickerId: string | null
  hoveredLayerFace: Face | null
  activeDrag: { layerKey: string; axis: Vec3Tuple } | null
  liveAngleRef: React.RefObject<number>
  carriedAngleRef: React.MutableRefObject<{ layerKey: string; angle: number } | null>
  onStickerHover: (cubie: MiniCubie, face: Face, pointerType: string) => void
  onStickerDown: (cubie: MiniCubie, face: Face, nativeEvent: PointerEvent) => void
}) {
  const [renderedState, setRenderedState] = useState<CubingPatternState | null>(state)
  const [turn, setTurn] = useState<MiniTurn | null>(null)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (!state) {
        setRenderedState(null)
        setTurn(null)
        return
      }
      if (!renderedState || reducedMotion) {
        setRenderedState(state)
        setTurn(null)
        carriedAngleRef.current = null
        return
      }
      if (miniCubeStateFingerprint(state) === miniCubeStateFingerprint(renderedState)) return
      if (turn) {
        if (miniCubeStateFingerprint(state) === miniCubeStateFingerprint(turn.endState)) return
        setRenderedState(state)
        setTurn(null)
        return
      }

      const parsed = turnMove ? parseMove(turnMove) : null
      if (!parsed) {
        setRenderedState(state)
        return
      }

      const targetAngle = miniCubeTurnAngleRad(parsed.face, parsed.turns)
      const carried =
        carriedAngleRef.current && carriedAngleRef.current.layerKey === parsed.face
          ? carriedAngleRef.current.angle
          : 0
      carriedAngleRef.current = null
      const remainingRatio = Math.max(0.25, Math.min(1, Math.abs(targetAngle - carried) / Math.abs(targetAngle)))

      setTurn({
        face: parsed.face,
        axis: miniCubeTurnAxis(parsed.face),
        startAngle: carried,
        angle: targetAngle,
        startState: renderedState,
        endState: state,
        durationMs: (parsed.turns === 2 ? 520 : 340) * remainingRatio,
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [state, renderedState, turn, turnMove, reducedMotion, carriedAngleRef])

  function handleTurnDone() {
    if (!turn) return
    setRenderedState(turn.endState)
    setTurn(null)
  }

  const staticState = turn ? turn.startState : renderedState
  const cubies = useMemo(() => buildCubies(staticState), [staticState])
  const dragFace = !turn && activeDrag ? (activeDrag.layerKey as Face) : null
  const staticCubies = turn
    ? cubies.filter((cubie) => !miniCubeCubieOnMoveFace(turn.face, cubie.position))
    : dragFace
      ? cubies.filter((cubie) => !miniCubeCubieOnMoveFace(dragFace, cubie.position))
      : cubies
  const draggingCubies = dragFace
    ? cubies.filter((cubie) => miniCubeCubieOnMoveFace(dragFace, cubie.position))
    : []

  return (
    <>
      <ambientLight intensity={1.55} />
      <hemisphereLight args={['#ffffff', '#d8f1ff', 0.85]} />
      <directionalLight position={[6, 10, 8]} intensity={1.35} />
      <directionalLight position={[-5, 2, 6]} intensity={0.6} />
      {staticCubies.map((cubie) => (
        <CubieMesh
          key={cubie.key}
          cubie={cubie}
          hoveredStickerId={turn ? null : hoveredStickerId}
          layerHighlighted={!turn && !!hoveredLayerFace && miniCubeCubieOnMoveFace(hoveredLayerFace, cubie.position)}
          onStickerHover={onStickerHover}
          onStickerDown={onStickerDown}
        />
      ))}
      {turn && (
        <RotatingLayer
          key={`${turn.face}-${miniCubeStateFingerprint(turn.endState)}`}
          turn={turn}
          onDone={handleTurnDone}
        />
      )}
      {!turn && activeDrag && (
        <LiveRotatingGroup axis={activeDrag.axis} angleRef={liveAngleRef}>
          {draggingCubies.map((cubie) => (
            <CubieMesh key={cubie.key} cubie={cubie} layerHighlighted />
          ))}
        </LiveRotatingGroup>
      )}
      <OrbitControls ref={orbitRef} enablePan={false} minDistance={3.5} maxDistance={8} />
      <DirectProjectionBridge
        apiRef={apiRef}
        orbitRef={orbitRef}
        orbitLocked={orbitLocked}
        onOrbitMove={onOrbitMove}
      />
    </>
  )
}

export function MiniCube3D({
  state,
  turnMove,
  onMove,
  reducedMotion = false,
  compactGizmo = false,
}: {
  state: CubingPatternState | null
  turnMove: string | null
  onMove?: (move: string) => void | boolean | Promise<void>
  reducedMotion?: boolean
  compactGizmo?: boolean
}) {
  const visibleFaces = useMemo(() => visibleFaceStickers(state), [state])
  const shellRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<ProjectionBridgeApi | null>(null)
  const orbitRef = useRef<OrbitControlsImpl | null>(null)
  const carriedAngleRef = useRef<{ layerKey: string; angle: number } | null>(null)

  const direct = useR3FDirectTurn({
    enabled: !!onMove && !!state,
    reducedMotion,
    onMove,
    apiRef,
    shellRef,
    carriedAngleRef,
  })

  const buildHit = (cubie: MiniCubie, face: Face): StickerHitInfo | null => {
    const api = apiRef.current
    if (!api) return null
    const normal = FACE_NORMALS[face]
    const surfacePoint: Vec3Tuple = [
      cubie.position[0] * POSITION_SCALE + normal[0] * (CUBIE_SIZE / 2),
      cubie.position[1] * POSITION_SCALE + normal[1] * (CUBIE_SIZE / 2),
      cubie.position[2] * POSITION_SCALE + normal[2] * (CUBIE_SIZE / 2),
    ]
    const candidates = nxnTurnCandidates(2, cubie.position, face, surfacePoint, api.project)
    if (!candidates.length) return null
    return {
      stickerId: `${cubie.key}:${face}`,
      surfacePoint,
      candidates,
    }
  }

  const hoveredLayerFace: Face | null = direct.hoveredGizmoMove
    ? (parseMove(direct.hoveredGizmoMove)?.face ?? null)
    : direct.activeDrag
      ? (direct.activeDrag.layerKey as Face)
      : null

  return (
    <div
      ref={shellRef}
      className="direct-puzzle-shell mini-cube-3d-stage"
      aria-label="2x2 3D cube preview"
      {...direct.shellHandlers}
    >
      <Canvas
        camera={{ position: [3.7, 3.1, 4.7], fov: 34 }}
        dpr={[1, 2]}
        style={{ width: '100%', height: '100%' }}
        onPointerMissed={() => direct.dismissGizmo()}
      >
        <MiniCubeScene
          state={state}
          turnMove={turnMove}
          reducedMotion={reducedMotion}
          apiRef={apiRef}
          orbitRef={orbitRef}
          orbitLocked={direct.orbitLocked}
          onOrbitMove={direct.dismissGizmo}
          hoveredStickerId={direct.hoveredStickerId}
          hoveredLayerFace={hoveredLayerFace}
          activeDrag={direct.activeDrag}
          liveAngleRef={direct.liveAngleRef}
          carriedAngleRef={carriedAngleRef}
          onStickerHover={(cubie, face, pointerType) =>
            direct.onStickerHover(buildHit(cubie, face), pointerType)
          }
          onStickerDown={(cubie, face, nativeEvent) => {
            const hit = buildHit(cubie, face)
            if (hit) direct.onStickerPointerDown(hit, nativeEvent)
          }}
        />
      </Canvas>
      <DirectGizmo
        arrows={direct.arrows}
        hoveredMove={direct.hoveredGizmoMove}
        onHoverMove={direct.setHoveredGizmoMove}
        onTriggerMove={direct.triggerMoveFromGizmo}
        compact={compactGizmo}
        {...direct.gizmoHandlers}
      />
      <div className="mini-cube-3d-a11y">
        {(['front', 'right', 'top'] as const).flatMap((faceName) =>
          visibleFaces[faceName].map((face, index) => (
            <span key={`${faceName}-label-${index}`} aria-label={`2x2 3D sticker ${faceName} ${index + 1} ${face}`} />
          )),
        )}
      </div>
    </div>
  )
}
