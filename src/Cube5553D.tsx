import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { FACE_COLORS } from './cube'
import type { Face } from './cube'
import { CUBE_555_RENDER_LAYOUT } from './Cube5553DLayout'
import { DirectGizmo } from './DirectGizmo'
import { nxnTurnCandidates, type Vec3Tuple } from './directTurn'
import {
  CUBE_555_STICKER_REFS,
  isCoordIn555MoveLayer,
  parse555Move,
  visible555Stickers,
} from './puzzles/555-cube'
import type { Cube555State, Parsed555Move } from './puzzles/555-cube'
import { DirectProjectionBridge, LiveRotatingGroup } from './r3fDirectControl'
import { useR3FDirectTurn, type ProjectionBridgeApi, type StickerHitInfo } from './useR3FDirectTurn'

type Vec3 = readonly [number, number, number]

const INTERIOR_COLOR = '#111827'
const MATERIAL_FACES: readonly Face[] = ['R', 'L', 'U', 'D', 'F', 'B']
const FACE_NORMALS: Record<Face, Vec3Tuple> = {
  R: [1, 0, 0],
  L: [-1, 0, 0],
  U: [0, 1, 0],
  D: [0, -1, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
}
const CUBIE_SIZE = CUBE_555_RENDER_LAYOUT.cubieSize
const POSITION_SCALE = CUBE_555_RENDER_LAYOUT.positionScale

type Cube555Cubie = {
  key: string
  coord: Vec3
  colors: Partial<Record<Face, Face>>
}

function normalToFace([x, y, z]: Vec3): Face | null {
  if (x === 1) return 'R'
  if (x === -1) return 'L'
  if (y === 1) return 'U'
  if (y === -1) return 'D'
  if (z === 1) return 'F'
  if (z === -1) return 'B'
  return null
}

function buildCubies(state: Cube555State): Cube555Cubie[] {
  const cubies = new Map<string, Cube555Cubie>()
  CUBE_555_STICKER_REFS.forEach((sticker) => {
    const color = state[sticker.index] as Face
    const cubieKey = sticker.coord.join(',')
    const face = normalToFace(sticker.normal)
    if (!face) return
    const cubie = cubies.get(cubieKey) ?? {
      key: cubieKey,
      coord: sticker.coord,
      colors: {},
    }
    cubie.colors[face] = color
    cubies.set(cubieKey, cubie)
  })
  return [...cubies.values()]
}

function stateFingerprint(state: Cube555State | null): string {
  if (!state) return 'loading'
  let hash = 0
  for (let i = 0; i < state.length; i++) {
    hash = (hash * 31 + state.charCodeAt(i)) >>> 0
  }
  return hash.toString(36).toUpperCase().padStart(7, '0')
}

function turnAxis(face: Face): 'x' | 'y' | 'z' {
  switch (face) {
    case 'U':
    case 'D':
      return 'y'
    case 'L':
    case 'R':
      return 'x'
    case 'F':
    case 'B':
      return 'z'
  }
}

function turnAngleRad(move: Parsed555Move): number {
  const sign = move.face === 'U' || move.face === 'R' || move.face === 'F' ? -1 : 1
  return sign * move.turns * (Math.PI / 2)
}

function CubieMesh({
  cubie,
  hoveredStickerId,
  layerHighlighted,
  onStickerHover,
  onStickerDown,
}: {
  cubie: Cube555Cubie
  hoveredStickerId?: string | null
  layerHighlighted?: boolean
  onStickerHover?: (cubie: Cube555Cubie, face: Face, pointerType: string) => void
  onStickerDown?: (cubie: Cube555Cubie, face: Face, nativeEvent: PointerEvent) => void
}) {
  const [x, y, z] = cubie.coord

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
        const isHovered = hoveredStickerId === `${cubie.key}:${face}`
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
            roughness={0.5}
            metalness={0.04}
          />
        )
      })}
    </mesh>
  )
}

type Turn = {
  move: Parsed555Move
  axis: 'x' | 'y' | 'z'
  startAngle: number
  angle: number
  startState: Cube555State
  endState: Cube555State
  durationMs: number
}

function RotatingLayer({ turn, onDone }: { turn: Turn; onDone: () => void }) {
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
    isCoordIn555MoveLayer(turn.move, cubie.coord),
  )

  return (
    <group ref={groupRef}>
      {cubies.map((cubie) => (
        <CubieMesh key={cubie.key} cubie={cubie} />
      ))}
    </group>
  )
}

function Cube555Scene({
  state,
  turnMove,
  reducedMotion,
  apiRef,
  orbitRef,
  orbitLocked,
  onOrbitMove,
  hoveredStickerId,
  hoveredMoveParsed,
  activeDrag,
  liveAngleRef,
  carriedAngleRef,
  onStickerHover,
  onStickerDown,
}: {
  state: Cube555State
  turnMove: string | null
  reducedMotion: boolean
  apiRef: React.MutableRefObject<ProjectionBridgeApi | null>
  orbitRef: React.RefObject<OrbitControlsImpl | null>
  orbitLocked: boolean
  onOrbitMove: () => void
  hoveredStickerId: string | null
  hoveredMoveParsed: Parsed555Move | null
  activeDrag: { layerKey: string; axis: Vec3Tuple } | null
  liveAngleRef: React.RefObject<number>
  carriedAngleRef: React.MutableRefObject<{ layerKey: string; angle: number } | null>
  onStickerHover: (cubie: Cube555Cubie, face: Face, pointerType: string) => void
  onStickerDown: (cubie: Cube555Cubie, face: Face, nativeEvent: PointerEvent) => void
}) {
  const [renderedState, setRenderedState] = useState<Cube555State>(state)
  const [turn, setTurn] = useState<Turn | null>(null)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (reducedMotion) {
        setRenderedState(state)
        setTurn(null)
        carriedAngleRef.current = null
        return
      }
      if (stateFingerprint(state) === stateFingerprint(renderedState)) return
      if (turn) {
        if (stateFingerprint(state) === stateFingerprint(turn.endState)) return
        setRenderedState(state)
        setTurn(null)
        return
      }

      const parsed = turnMove ? parse555Move(turnMove) : null
      if (!parsed) {
        setRenderedState(state)
        return
      }

      const layerKey = parsed.wide ? `${parsed.face}w` : parsed.face
      const targetAngle = turnAngleRad(parsed)
      const carried =
        carriedAngleRef.current && carriedAngleRef.current.layerKey === layerKey
          ? carriedAngleRef.current.angle
          : 0
      carriedAngleRef.current = null
      const remainingRatio = Math.max(0.25, Math.min(1, Math.abs(targetAngle - carried) / Math.abs(targetAngle)))

      setTurn({
        move: parsed,
        axis: turnAxis(parsed.face),
        startAngle: carried,
        angle: targetAngle,
        startState: renderedState,
        endState: state,
        durationMs: (parsed.turns === 2 ? 600 : 400) * remainingRatio,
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
  const dragMoveParsed = !turn && activeDrag ? parse555Move(activeDrag.layerKey) : null
  const staticCubies = turn
    ? cubies.filter((cubie) => !isCoordIn555MoveLayer(turn.move, cubie.coord))
    : dragMoveParsed
      ? cubies.filter((cubie) => !isCoordIn555MoveLayer(dragMoveParsed, cubie.coord))
      : cubies
  const draggingCubies = dragMoveParsed
    ? cubies.filter((cubie) => isCoordIn555MoveLayer(dragMoveParsed, cubie.coord))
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
          layerHighlighted={!turn && !!hoveredMoveParsed && isCoordIn555MoveLayer(hoveredMoveParsed, cubie.coord)}
          onStickerHover={onStickerHover}
          onStickerDown={onStickerDown}
        />
      ))}
      {turn && (
        <RotatingLayer
          key={`${turn.move.raw}-${stateFingerprint(turn.endState)}`}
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
      <OrbitControls ref={orbitRef} enablePan={false} minDistance={4.2} maxDistance={9} />
      <DirectProjectionBridge
        apiRef={apiRef}
        orbitRef={orbitRef}
        orbitLocked={orbitLocked}
        onOrbitMove={onOrbitMove}
      />
    </>
  )
}

export function Cube5553D({
  state,
  turnMove,
  onMove,
  reducedMotion = false,
  compactGizmo = false,
}: {
  state: Cube555State
  turnMove: string | null
  onMove?: (move: string) => void | boolean | Promise<void>
  reducedMotion?: boolean
  compactGizmo?: boolean
}) {
  const visibleStickers = useMemo(() => visible555Stickers(state), [state])
  const shellRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<ProjectionBridgeApi | null>(null)
  const orbitRef = useRef<OrbitControlsImpl | null>(null)
  const carriedAngleRef = useRef<{ layerKey: string; angle: number } | null>(null)

  const direct = useR3FDirectTurn({
    enabled: !!onMove,
    reducedMotion,
    onMove,
    apiRef,
    shellRef,
    carriedAngleRef,
  })

  const buildHit = (cubie: Cube555Cubie, face: Face): StickerHitInfo | null => {
    const api = apiRef.current
    if (!api) return null
    const normal = FACE_NORMALS[face]
    const surfacePoint: Vec3Tuple = [
      cubie.coord[0] * POSITION_SCALE + normal[0] * (CUBIE_SIZE / 2),
      cubie.coord[1] * POSITION_SCALE + normal[1] * (CUBIE_SIZE / 2),
      cubie.coord[2] * POSITION_SCALE + normal[2] * (CUBIE_SIZE / 2),
    ]
    const candidates = nxnTurnCandidates(5, cubie.coord, face, surfacePoint, api.project)
    if (!candidates.length) return null
    return {
      stickerId: `${cubie.key}:${face}`,
      surfacePoint,
      candidates,
    }
  }

  const hoveredMoveParsed = useMemo(() => {
    const raw = direct.hoveredGizmoMove ?? direct.activeDrag?.layerKey
    return raw ? parse555Move(raw) : null
  }, [direct.hoveredGizmoMove, direct.activeDrag?.layerKey])

  return (
    <div
      ref={shellRef}
      className="direct-puzzle-shell mini-cube-3d-stage cube-555-3d-stage"
      aria-label="5x5 3D cube preview"
      {...direct.shellHandlers}
    >
      <Canvas
        camera={{ position: [4.0, 3.3, 5.4], fov: 34 }}
        dpr={[1, 2]}
        style={{ width: '100%', height: '100%' }}
        onPointerMissed={() => direct.dismissGizmo()}
      >
        <Cube555Scene
          state={state}
          turnMove={turnMove}
          reducedMotion={reducedMotion}
          apiRef={apiRef}
          orbitRef={orbitRef}
          orbitLocked={direct.orbitLocked}
          onOrbitMove={direct.dismissGizmo}
          hoveredStickerId={direct.hoveredStickerId}
          hoveredMoveParsed={hoveredMoveParsed}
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
        {visibleStickers.map((face, index) => (
          <span key={`${index}-${face}`} aria-label={`5x5 3D sticker ${index + 1} ${face}`} />
        ))}
      </div>
    </div>
  )
}
