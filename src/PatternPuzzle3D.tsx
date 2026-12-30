import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BufferAttribute, BufferGeometry, DoubleSide, Quaternion, Vector3, type Group } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { DirectGizmo } from './DirectGizmo'
import {
  getPatternPuzzleModel,
  isStickerInPatternMove,
  patternTurnCandidatesForSticker,
  stickerColorForPatternState,
  type PatternPuzzleKind,
  type PatternPuzzleModel,
  type PatternStickerGeom,
} from './patternGeometry'
import type { CubingPatternState } from './puzzles/cubingPattern'
import { DirectProjectionBridge, LiveRotatingGroup } from './r3fDirectControl'
import { useR3FDirectTurn, type ProjectionBridgeApi, type StickerHitInfo } from './useR3FDirectTurn'
import type { Vec3Tuple } from './directTurn'

const CASING_COLOR = '#111827'

function stateFingerprint(state: CubingPatternState | null): string {
  if (!state) return 'loading'
  const serialized = JSON.stringify(state.patternData)
  let hash = 0
  for (let i = 0; i < serialized.length; i++) {
    hash = (hash * 31 + serialized.charCodeAt(i)) >>> 0
  }
  return hash.toString(36).toUpperCase().padStart(7, '0')
}

function buildPolygonGeometry(vertices: readonly Vec3Tuple[]): BufferGeometry {
  // Fan-triangulate convex polygon (triangle for Pyraminx / Skewb corners, quad for Skewb centers)
  const positions: number[] = []
  for (let i = 1; i + 1 < vertices.length; i++) {
    const a = vertices[0]!
    const b = vertices[i]!
    const c = vertices[i + 1]!
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
  }
  const geom = new BufferGeometry()
  geom.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geom.computeVertexNormals()
  return geom
}

function StickerPolygonMesh({
  sticker,
  color,
  highlighted,
  layerHighlighted,
  onHover,
  onPress,
}: {
  sticker: PatternStickerGeom
  color: string
  highlighted: boolean
  layerHighlighted: boolean
  onHover?: (sticker: PatternStickerGeom, pointerType: string) => void
  onPress?: (sticker: PatternStickerGeom, nativeEvent: PointerEvent) => void
}) {
  const geometry = useMemo(() => buildPolygonGeometry(sticker.vertices), [sticker.vertices])
  useEffect(() => () => geometry.dispose(), [geometry])

  const emissive = layerHighlighted ? '#ffcf33' : highlighted ? '#ffffff' : '#000000'
  const emissiveIntensity = layerHighlighted ? 0.28 : highlighted ? 0.14 : 0

  return (
    <mesh
      geometry={geometry}
      onPointerOver={e => {
        e.stopPropagation()
        onHover?.(sticker, e.nativeEvent.pointerType || 'mouse')
      }}
      onPointerMove={e => {
        e.stopPropagation()
        onHover?.(sticker, e.nativeEvent.pointerType || 'mouse')
      }}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        if (e.button === 0 && onPress) {
          e.stopPropagation()
          onPress(sticker, e.nativeEvent)
        }
      }}
    >
      <meshStandardMaterial
        color={color}
        roughness={0.42}
        metalness={0.04}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        side={DoubleSide}
      />
    </mesh>
  )
}

function BackingCore({ faces }: { faces: readonly (readonly Vec3Tuple[])[] }) {
  const geometries = useMemo(() => faces.map(buildPolygonGeometry), [faces])
  useEffect(() => () => geometries.forEach(g => g.dispose()), [geometries])

  return (
    <group>
      {geometries.map((geom, i) => (
        <mesh key={i} geometry={geom}>
          <meshStandardMaterial color={CASING_COLOR} roughness={0.62} metalness={0.06} side={DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

type PatternTurnAnim = {
  move: string
  layerKey: string
  axis: Vec3Tuple
  startAngle: number
  targetAngle: number
  startState: CubingPatternState
  endState: CubingPatternState
  durationMs: number
}

function RotatingPatternLayer({
  model,
  turn,
  onDone,
}: {
  model: PatternPuzzleModel
  turn: PatternTurnAnim
  onDone: () => void
}) {
  const groupRef = useRef<Group>(null)
  const startedAt = useRef<number | null>(null)
  const doneRef = useRef(false)
  const axisVec = useMemo(() => new Vector3(...turn.axis).normalize(), [turn.axis])
  const quat = useRef(new Quaternion())

  useFrame(() => {
    const g = groupRef.current
    if (!g) return
    const now = performance.now()
    startedAt.current ??= now
    const t = Math.min(1, (now - startedAt.current) / turn.durationMs)
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
    const angle = turn.startAngle + (turn.targetAngle - turn.startAngle) * eased
    quat.current.setFromAxisAngle(axisVec, angle)
    g.quaternion.copy(quat.current)
    if (t >= 1 && !doneRef.current) {
      doneRef.current = true
      onDone()
    }
  })

  const movingStickers = useMemo(
    () => model.stickers.filter(s => isStickerInPatternMove(model, turn.move, s)),
    [model, turn.move],
  )

  return (
    <group ref={groupRef}>
      {movingStickers.map(sticker => (
        <StickerPolygonMesh
          key={sticker.id}
          sticker={sticker}
          color={stickerColorForPatternState(model, turn.startState, sticker)}
          highlighted={false}
          layerHighlighted={false}
        />
      ))}
    </group>
  )
}

function PatternScene({
  model,
  state,
  turnMove,
  reducedMotion,
  apiRef,
  orbitRef,
  orbitLocked,
  onOrbitMove,
  hoveredStickerId,
  hoveredLayerKey,
  activeDrag,
  liveAngleRef,
  carriedAngleRef,
  onHoverSticker,
  onPressSticker,
}: {
  model: PatternPuzzleModel
  state: CubingPatternState | null
  turnMove: string | null
  reducedMotion: boolean
  apiRef: React.MutableRefObject<ProjectionBridgeApi | null>
  orbitRef: React.RefObject<OrbitControlsImpl | null>
  orbitLocked: boolean
  onOrbitMove: () => void
  hoveredStickerId: string | null
  hoveredLayerKey: string | null
  activeDrag: { layerKey: string; axis: Vec3Tuple } | null
  liveAngleRef: React.RefObject<number>
  carriedAngleRef: React.MutableRefObject<{ layerKey: string; angle: number } | null>
  onHoverSticker: (sticker: PatternStickerGeom, pointerType: string) => void
  onPressSticker: (sticker: PatternStickerGeom, nativeEvent: PointerEvent) => void
}) {
  const [renderedState, setRenderedState] = useState<CubingPatternState | null>(state)
  const [turn, setTurn] = useState<PatternTurnAnim | null>(null)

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
      if (stateFingerprint(state) === stateFingerprint(renderedState)) return
      if (turn) {
        if (stateFingerprint(state) === stateFingerprint(turn.endState)) return
        setRenderedState(state)
        setTurn(null)
        return
      }

      const moveEntry = turnMove ? model.moveByName.get(turnMove) : undefined
      if (!moveEntry) {
        setRenderedState(state)
        return
      }

      const targetAngle = moveEntry.def.stepRad * moveEntry.sign
      const carried =
        carriedAngleRef.current && carriedAngleRef.current.layerKey === moveEntry.def.move
          ? carriedAngleRef.current.angle
          : 0
      carriedAngleRef.current = null
      const remainingRatio = Math.max(0.25, Math.min(1, Math.abs(targetAngle - carried) / Math.abs(targetAngle)))

      setTurn({
        move: turnMove!,
        layerKey: moveEntry.def.move,
        axis: moveEntry.def.axis,
        startAngle: carried,
        targetAngle,
        startState: renderedState,
        endState: state,
        durationMs: 360 * remainingRatio,
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [state, renderedState, turn, turnMove, reducedMotion, model, carriedAngleRef])

  function handleTurnDone() {
    if (!turn) return
    setRenderedState(turn.endState)
    setTurn(null)
  }

  const displayState = turn ? turn.startState : renderedState
  const movingCheck = (sticker: PatternStickerGeom): boolean => {
    if (turn) return isStickerInPatternMove(model, turn.move, sticker)
    if (activeDrag) return isStickerInPatternMove(model, activeDrag.layerKey, sticker)
    return false
  }

  const staticStickers = model.stickers.filter(s => !movingCheck(s))
  const draggingStickers = !turn && activeDrag ? model.stickers.filter(movingCheck) : []

  return (
    <>
      <ambientLight intensity={1.55} />
      <hemisphereLight args={['#ffffff', '#d8f1ff', 0.85]} />
      <directionalLight position={[6, 10, 8]} intensity={1.35} />
      <directionalLight position={[-5, 2, 6]} intensity={0.6} />
      <BackingCore faces={model.backingFaces} />
      {staticStickers.map(sticker => (
        <StickerPolygonMesh
          key={sticker.id}
          sticker={sticker}
          color={stickerColorForPatternState(model, displayState, sticker)}
          highlighted={!turn && hoveredStickerId === sticker.id}
          layerHighlighted={!turn && !!hoveredLayerKey && isStickerInPatternMove(model, hoveredLayerKey, sticker)}
          onHover={onHoverSticker}
          onPress={onPressSticker}
        />
      ))}
      {turn && (
        <RotatingPatternLayer
          key={`${turn.move}-${stateFingerprint(turn.endState)}`}
          model={model}
          turn={turn}
          onDone={handleTurnDone}
        />
      )}
      {!turn && activeDrag && (
        <LiveRotatingGroup axis={activeDrag.axis} angleRef={liveAngleRef}>
          {draggingStickers.map(sticker => (
            <StickerPolygonMesh
              key={sticker.id}
              sticker={sticker}
              color={stickerColorForPatternState(model, displayState, sticker)}
              highlighted={false}
              layerHighlighted
            />
          ))}
        </LiveRotatingGroup>
      )}
      <OrbitControls
        ref={orbitRef}
        enablePan={false}
        minDistance={3.2}
        maxDistance={8.5}
      />
      <DirectProjectionBridge
        apiRef={apiRef}
        orbitRef={orbitRef}
        orbitLocked={orbitLocked}
        onOrbitMove={onOrbitMove}
      />
    </>
  )
}

export function PatternPuzzle3D({
  puzzle,
  state,
  turnMove,
  onMove,
  reducedMotion = false,
  ariaLabel,
  compactGizmo = false,
}: {
  puzzle: PatternPuzzleKind
  state: CubingPatternState | null
  turnMove: string | null
  onMove?: (move: string) => void | boolean | Promise<void>
  reducedMotion?: boolean
  ariaLabel?: string
  compactGizmo?: boolean
}) {
  const model = useMemo(() => getPatternPuzzleModel(puzzle), [puzzle])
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

  const buildHit = (sticker: PatternStickerGeom): StickerHitInfo | null => {
    const api = apiRef.current
    if (!api) return null
    const candidates = patternTurnCandidatesForSticker(model, sticker, api.project)
    if (!candidates.length) return null
    return {
      stickerId: sticker.id,
      surfacePoint: sticker.center,
      candidates,
    }
  }

  const hoveredLayerKey = direct.hoveredGizmoMove
    ? (model.moveByName.get(direct.hoveredGizmoMove)?.def.move ?? null)
    : direct.activeDrag?.layerKey ?? null

  const cameraPos: [number, number, number] =
    puzzle === 'pyraminx' ? [3.3, 2.7, 5.1] : [3.9, 3.1, 4.7]

  return (
    <div
      ref={shellRef}
      className={`direct-puzzle-shell mini-cube-3d-stage pattern-puzzle-3d-${puzzle}`}
      aria-label={ariaLabel ?? `${puzzle} 3D interactive puzzle`}
      data-puzzle={puzzle}
      {...direct.shellHandlers}
    >
      <Canvas
        camera={{ position: cameraPos, fov: 35 }}
        dpr={[1, 2]}
        style={{ width: '100%', height: '100%' }}
        onPointerMissed={() => direct.dismissGizmo()}
      >
        <PatternScene
          model={model}
          state={state}
          turnMove={turnMove}
          reducedMotion={reducedMotion}
          apiRef={apiRef}
          orbitRef={orbitRef}
          orbitLocked={direct.orbitLocked}
          onOrbitMove={direct.dismissGizmo}
          hoveredStickerId={direct.hoveredStickerId}
          hoveredLayerKey={hoveredLayerKey}
          activeDrag={direct.activeDrag}
          liveAngleRef={direct.liveAngleRef}
          carriedAngleRef={carriedAngleRef}
          onHoverSticker={(sticker, pointerType) => direct.onStickerHover(buildHit(sticker), pointerType)}
          onPressSticker={(sticker, nativeEvent) => {
            const hit = buildHit(sticker)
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
    </div>
  )
}
