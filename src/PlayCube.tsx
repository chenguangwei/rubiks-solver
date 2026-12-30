import { useEffect, useId, useRef, useState } from 'react'
// Use only the math modules here so the lesson never imports the WebGL renderer.
import { Euler } from 'three/src/math/Euler.js'
import { Matrix4 } from 'three/src/math/Matrix4.js'
import { Vector3 } from 'three/src/math/Vector3.js'
import { CENTER_INDICES, FACES, type Face } from './cube'
import {
  PLACEMENTS_3D, STICKERS_BY_CUBIE, cubieOnFace, rotationAngle, rotationAxis,
} from './cubies'
import { parseMove, type ParsedMove } from './moves'
import { applyMoves } from './solver-core'
import { useI18n } from './i18n'
import { StickerSheet } from './StickerArt'
import { useCubeTheme, type CubeTheme } from './themes'

type PlayCubeProps = {
  state: string
  onMove?: (move: string) => void
  onPaint?: (index: number) => void
  resetKey: number
  reducedMotion: boolean
  highlightFace?: Face
  guidanceMove?: string
  /** Cubejs facelet positions in the supplied state. */
  targetStickers?: readonly number[]
  /** The first lesson lets a tap on the marked edge follow the arrow. */
  tapTargetMove?: string
  viewFace?: Face
  theme?: CubeTheme
  diagram?: boolean
  swipeTurns?: boolean
}

const paints: Record<Face, string[]> = {
  U: ['#ffffff', '#f9fdff', '#dae7f6'],
  R: ['#ff7160', '#ff3936', '#e4162b'],
  F: ['#42ef9d', '#12d682', '#02af69'],
  D: ['#ffed67', '#ffdb19', '#ffb900'],
  L: ['#ffb040', '#ff811b', '#ff5c07'],
  B: ['#58baff', '#2588ff', '#0752e7'],
}

const shells: Record<CubeTheme, string[]> = {
  classic: ['#65748c', '#1a2233', '#0d1220'],
  lunar: ['#ffc96d', '#741e31', '#3e1425'],
  plush: ['#ffdfbe', '#784954', '#472b38'],
  ocean: ['#98faff', '#115f91', '#092c5d'],
  cosmos: ['#c894ff', '#422590', '#180e49'],
}

const pieces = Object.entries(STICKERS_BY_CUBIE)
const turns = FACES.flatMap(face => [face, face + "'", face + '2'])
const camera = new Vector3(0, 0, 15)
const defaultView = { yaw: -.68, pitch: .51 }
type View = typeof defaultView

// Keep the same hand position for U, F and R. Show the underside for D
// without flipping left and right, and keep white on top for L and B.
function viewFor(face?: Face): View {
  if (face === 'L') return { yaw: .72, pitch: .51 }
  if (face === 'B') return { yaw: -2.36, pitch: .51 }
  if (face === 'D') return { yaw: -.68, pitch: -.69 }
  return defaultView
}

function useView(face: Face | undefined, reduced: boolean, turning: boolean) {
  const [position, setPosition] = useState<{
    face?: Face; view: View; pan?: { start: View; yawDelta: number; end: View }
  }>(() => ({ face, view: viewFor(face) }))
  const { view, pan } = position
  // Let the learner see the current move finish before facing the next move.
  if (!turning && (position.face !== face || (reduced && pan))) {
    const end = viewFor(face)
    const diff = end.yaw - view.yaw
    const yawDelta = Math.atan2(Math.sin(diff), Math.cos(diff))
    const snap = reduced || Math.abs(yawDelta) + Math.abs(end.pitch - view.pitch) < .001
    setPosition(snap ? { face, view: end } : { face, view, pan: { start: view, yawDelta, end } })
  }
  useEffect(() => {
    if (!pan) return
    const started = performance.now()
    let id: number
    const { start, yawDelta, end } = pan
    function tick(now: number) {
      const fraction = Math.min(1, Math.max(0, now - started) / 320)
      const t = .5 - .5 * Math.cos(fraction * Math.PI)
      const next = { yaw: start.yaw + yawDelta * t, pitch: start.pitch + (end.pitch - start.pitch) * t }
      setPosition(current => {
        if (current.pan !== pan) return current
        return fraction === 1 ? { face: current.face, view: end } : { ...current, view: next }
      })
      if (fraction < 1) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [pan])

  // A manual rotation takes precedence until the instructor changes face.
  return { view, panning: !!pan, setView: (next: View) => setPosition({ face, view: next }) }
}

function project(v: Vector3) {
  const scale = 195 * camera.z / (camera.z - v.z)
  return [v.x * scale, -v.y * scale]
}

// Right and down are the actual column and row directions of each face,
// including the reversed columns on B and the reversed depth on D.
const basis = Object.fromEntries(FACES.map(face => {
  const mid = CENTER_INDICES[face]
  const normal = new Vector3(...PLACEMENTS_3D[mid].normal)
  const right = new Vector3(...PLACEMENTS_3D[mid + 1].cubie).sub(normal)
  return [face, { normal, right, down: right.clone().cross(normal) }]
})) as Record<Face, { normal: Vector3; right: Vector3; down: Vector3 }>

// Local derivative of our perspective projection at the sticker center.
// The icon and trim are drawn in a 100-unit square on its tangent plane.
function tileMatrix(origin: Vector3, face: Face, matrix: Matrix4) {
  const depth = camera.z - origin.z
  const scale = .00856 * 195 * camera.z / depth
  function tangent(v: Vector3) {
    const { x, y, z } = v.clone().applyMatrix4(matrix)
    return [scale * (x + origin.x * z / depth), -scale * (y + origin.y * z / depth)]
  }
  return 'matrix(' + [...tangent(basis[face].right), ...tangent(basis[face].down), ...project(origin)].join(' ') + ')'
}

// A picture cube has a preferred orientation. Follow the physical sticker
// throughout a turn but settle the illustration upright on its new face.
function settleAngle(face: Face, end: Matrix4) {
  const normal = basis[face].normal.clone().applyMatrix4(end)
  const dest = FACES.find(f => basis[f].normal.dot(normal) > .99)!
  const right = basis[dest].right
  const x = right.dot(basis[face].right.clone().applyMatrix4(end))
  const y = right.dot(basis[face].down.clone().applyMatrix4(end))
  return 90 * Math.round(Math.atan2(y, x) * 2 / Math.PI)
}

// A swipe follows a row or column of the touched face. For a clockwise
// turn the tangent along that row is the touched normal crossed with the
// turning normal. Project both points so the signs still work after orbiting.
function swipeMove(index: number, view: Matrix4, dx: number, dy: number) {
  const tile = PLACEMENTS_3D[index]
  const normal = basis[tile.face].normal
  const start = new Vector3(...tile.cubie).addScaledVector(normal, .49)
  const [x, y] = project(start.clone().applyMatrix4(view))
  let best = .77
  let chosen: string | undefined
  for (const face of ['U', 'R', 'F'] as const) {
    if (tile.face === face || !cubieOnFace(face, tile.cubie)) continue
    const along = normal.clone().cross(basis[face].normal)
    const [a, b] = project(along.add(start).applyMatrix4(view))
    const score = ((a - x) * dx + (b - y) * dy) / (Math.hypot(a - x, b - y) * Math.hypot(dx, dy))
    if (Math.abs(score) > best) {
      chosen = face + (score < 0 ? "'" : '')
      best = Math.abs(score)
    }
  }
  return chosen
}

// Draw the path on the layer itself, in the same coordinate system as its
// animation. Positive Singmaster turns rotate clockwise about the outward
// normal. R therefore carries the front edge up, U carries it left.
function MoveArrow({ move, matrix, reduced }: { move: ParsedMove; matrix: Matrix4; reduced: boolean }) {
  const trail = useRef<SVGPathElement>(null)
  useEffect(() => {
    if (reduced) return
    const animation = trail.current?.animate?.(
      [{ strokeDashoffset: '.18' }, { strokeDashoffset: '-1' }],
      { duration: 680, iterations: 2, easing: 'ease-in-out' },
    )
    return () => animation?.cancel()
  }, [move.raw, reduced])

  const normal = new Vector3(...PLACEMENTS_3D[CENTER_INDICES[move.face]].normal)
  // When the learner orbits past this face, don't draw through the cube.
  if (normal.clone().applyMatrix4(matrix).z < .22) return null
  const center = normal.clone().multiplyScalar(1.5)
  const edge = normal.z ? new Vector3(0, 1, 0) : new Vector3(0, 0, 1)
  const arc = Array.from({ length: 25 }, (_, i) => {
    const angle = (.5 - i / 24) * move.turns * Math.PI / 2
    const radial = edge.clone().applyAxisAngle(normal, angle)
    return project(center.clone().addScaledVector(radial, 1.08).applyMatrix4(matrix))
  })
  // Construct the arrowhead in screen space so it stays legible at an angle.
  const [x, y] = arc.at(-1)!
  const [a, b] = arc.at(-3)!
  const angle = Math.atan2(y - b, x - a)
  const wing = (sign: number) => [x - 47 * Math.cos(angle + sign * .72), y - 47 * Math.sin(angle + sign * .72)]
  const shaft = 'M' + arc.join('L')
  const arrow = shaft + 'M' + wing(-1) + 'L' + [x, y] + 'L' + wing(1)
  const [cx, cy] = project(center.applyMatrix4(matrix))
  return (
    <g data-guidance={move.raw} aria-hidden="true" pointerEvents="none" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={arrow} stroke="#122536" strokeWidth="36" />
      <path d={arrow} stroke="#fffbe2" strokeWidth="21" />
      {!reduced && <path ref={trail} d={shaft} pathLength="1" stroke="#ffbf23" strokeWidth="15"
        strokeDasharray=".18 1" strokeDashoffset=".18" />}
      {move.turns === 2 && (
        <g transform={`translate(${cx} ${cy})`}>
          <rect x="-51" y="-33" width="102" height="66" rx="26" fill="#122536" />
          <text y="18" fill="#fffbe2" fontSize="54" fontWeight="900" textAnchor="middle">×2</text>
        </g>
      )}
    </g>
  )
}

// Perspective-project the four corners, then round them in the plane of the face.
function square(center: Vector3, normal: Vector3, matrix: Matrix4, size: number, radius: number) {
  const u = normal.y ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0)
  const v = u.clone().cross(normal).applyMatrix4(matrix).multiplyScalar(size)
  u.applyMatrix4(matrix).multiplyScalar(size)
  const points = [center.clone().sub(u).sub(v), center.clone().add(u).sub(v),
    center.clone().add(u).add(v), center.clone().sub(u).add(v)].map(project)
  return points.map(([x, y], i) => {
    const toward = ([a, b]: number[]) => [x + (a - x) * radius, y + (b - y) * radius]
    return `${i ? 'L' : 'M'}${toward(points[(i + 3) % 4])}Q${x},${y} ${toward(points[(i + 1) % 4])}`
  }).join('') + 'Z'
}

// An inset box with a round stroke gives the piece a continuous curved casing,
// including the internal surfaces exposed during a layer turn.
const corners: Vector3[] = []
for (const x of [-.42, .42]) for (const y of [-.42, .42]) for (const z of [-.42, .42]) {
  corners.push(new Vector3(x, y, z))
}

function silhouette(center: Vector3, matrix: Matrix4) {
  const points = corners.map(point => project(point.clone().applyMatrix4(matrix).add(center)))
    .sort(([x, y], [a, b]) => x - a || y - b)
  function half() {
    const hull: number[][] = []
    for (const p of points) {
      while (hull.length >= 2) {
        const [a, b] = hull[hull.length - 2]
        const [x, y] = hull[hull.length - 1]
        if ((x - a) * (p[1] - b) > (y - b) * (p[0] - a)) break
        hull.pop()
      }
      hull.push(p)
    }
    return hull.slice(0, -1)
  }
  const top = half()
  points.reverse()
  return 'M' + [...top, ...half()].join('L') + 'Z'
}

function useTurn(state: string, reducedMotion: boolean) {
  const [snapshot, setFrame] = useState<{
    from: string; to: string; move: ParsedMove | null; progress: number
  }>({ from: state, to: state, move: null, progress: 1 })
  let frame = snapshot
  // Legal single moves animate. A new puzzle, reset or jump goes straight to its state.
  if (frame.to !== state || (reducedMotion && frame.move)) {
    const raw = !reducedMotion && turns.find(move => applyMoves(frame.to, move) === state)
    // Report a pending turn immediately so the camera and target outlines
    // don't advance to the next lesson step in this same render.
    frame = { from: frame.to, to: state, move: raw ? parseMove(raw) : null, progress: 0 }
    setFrame(frame)
  }
  const move = frame.move
  useEffect(() => {
    if (!move) return
    const started = performance.now()
    const duration = move.turns === 2 ? 480 : 340
    let id: number
    function tick(now: number) {
      const progress = Math.min(1, Math.max(0, now - started) / duration)
      setFrame(current => current.move === move
        ? { ...current, progress, move: progress === 1 ? null : move }
        : current)
      if (progress < 1) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [move])
  if (!move) return null
  const eased = .5 - .5 * Math.cos(frame.progress * Math.PI)
  const axis = new Vector3()
  axis[rotationAxis(move.face)] = 1
  const angle = rotationAngle(move.face, move.turns)
  return {
    face: move.face, state: frame.from,
    rotation: new Matrix4().makeRotationAxis(axis, angle * eased),
    end: new Matrix4().makeRotationAxis(axis, angle),
    eased,
  }
}

function CubeView({ state, onMove, onPaint, reducedMotion, highlightFace, guidanceMove, targetStickers,
  viewFace, theme: override, swipeTurns, diagram, tapTargetMove }: PlayCubeProps) {
  const { t } = useI18n()
  const selected = useCubeTheme()
  const theme = override ?? selected
  const shell = shells[theme]
  const id = useId()
  const turn = useTurn(state, reducedMotion)
  const guide = guidanceMove ? parseMove(guidanceMove) : null
  const focus = viewFace ?? guide?.face
  const { view, panning, setView } = useView(focus, reducedMotion, !!turn)
  const [pendingMove, setPendingMove] = useState<string>()
  const arrow = pendingMove ? parseMove(pendingMove) : guide
  // Keep the original markings on moving stickers until the new state lands.
  const [marks, setMarks] = useState(targetStickers)
  if (!turn && marks !== targetStickers) setMarks(targetStickers)
  const gesture = useRef<{
    pointer: number; x: number; y: number; start: typeof view; moved: boolean; face?: string
    paintIndex?: number
    tile?: number
    move?: string
  } | null>(null)
  const fixed = new Matrix4().makeRotationFromEuler(new Euler(view.pitch, view.yaw, 0))
  const rotating = turn ? fixed.clone().multiply(turn.rotation) : fixed
  const piecesInView = pieces.map(([key, stickers]) => {
    const position = stickers[0].cubie
    const matrix = turn && cubieOnFace(turn.face, position) ? rotating : fixed
    const center = new Vector3(...position).applyMatrix4(matrix)
    return { key, stickers, matrix, center, outline: silhouette(center, matrix) }
  }).sort((a, b) => a.center.z - b.center.z)
  const fill = (name: string) => `url(#${id}-${name})`

  function rotate(start: typeof view, dx: number, dy: number) {
    setView({
      yaw: start.yaw + dx,
      pitch: Math.max(-Math.PI / 2, Math.min(Math.PI / 2, start.pitch + dy)),
    })
  }

  function stopGesture() {
    gesture.current = null
    setPendingMove(undefined)
  }

  return (
    <svg
      viewBox="-500 -465 1000 1000" width="100%" height="100%"
      style={{ display: 'block', overflow: 'visible', touchAction: 'none', userSelect: 'none', cursor: 'grab' }}
      role="group" aria-label={diagram ? undefined : t('main.preview')} tabIndex={diagram ? -1 : 0} data-theme={theme}
      aria-keyshortcuts={onMove ? 'U R F D L B Shift+U Shift+R Shift+F Shift+D Shift+L Shift+B' : undefined}
      onKeyDown={e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return
        const face = e.key.toUpperCase()
        if (onMove && FACES.includes(face as Face)) {
          if (!e.repeat && !turn) onMove(face + (e.shiftKey ? "'" : ''))
        } else if (e.key === 'Home') setView(viewFor(focus))
        else if (e.key === 'ArrowLeft') rotate(view, -.3, 0)
        else if (e.key === 'ArrowRight') rotate(view, .3, 0)
        else if (e.key === 'ArrowUp') rotate(view, 0, -.3)
        else if (e.key === 'ArrowDown') rotate(view, 0, .3)
        else return
        e.preventDefault()
        e.stopPropagation()
      }}
      onPointerDown={e => {
        if (e.button !== 0 || gesture.current) return
        e.currentTarget.setPointerCapture?.(e.pointerId)
        const sticker = (e.target as Element).closest('[data-face]')
        gesture.current = {
          pointer: e.pointerId, x: e.clientX, y: e.clientY, start: view, moved: false,
          face: sticker?.getAttribute('data-face') ?? undefined,
          paintIndex: onPaint && sticker ? Number(sticker.getAttribute('data-index')) : undefined,
          tile: swipeTurns && onMove && sticker && !turn && !panning ? Number(sticker.getAttribute('data-index')) : undefined,
        }
      }}
      onPointerMove={e => {
        const g = gesture.current
        if (!g || e.pointerId !== g.pointer) return
        const dx = e.clientX - g.x
        const dy = e.clientY - g.y
        if (!g.moved && Math.hypot(dx, dy) < 6) return
        g.moved = true
        if (g.tile !== undefined) {
          const short = Math.hypot(dx, dy) < 12
          g.move = short ? undefined : swipeMove(g.tile, fixed, dx, dy)
          setPendingMove(g.move)
          if (short || g.move) return
          g.tile = undefined
        }
        const width = e.currentTarget.getBoundingClientRect().width
        if (width <= 0) return
        const scale = Math.PI / width
        rotate(g.start, dx * scale, dy * scale)
      }}
      onPointerCancel={stopGesture}
      onLostPointerCapture={stopGesture}
      onPointerUp={e => {
        const g = gesture.current
        if (!g || e.pointerId !== g.pointer) return
        stopGesture()
        if (!g.moved && !turn && g.paintIndex !== undefined) onPaint?.(g.paintIndex)
        else if (!turn && g.move && swipeTurns) onMove?.(g.move)
        else if (!turn && !g.moved && !e.shiftKey && tapTargetMove && g.tile !== undefined &&
          targetStickers?.includes(g.tile)) onMove?.(tapTargetMove)
        else if (!g.moved && g.face && !turn) onMove?.(g.face + (e.shiftKey ? "'" : ''))
      }}
    >
      <defs>
        <StickerSheet id={id} theme={theme} />
        {FACES.map(face => (
          <linearGradient id={id + '-' + face} key={face} x2=".2" y2="1">
            {paints[face].map((color, i) => <stop key={i} offset={i / 2} stopColor={color} />)}
          </linearGradient>
        ))}
        <linearGradient id={id + '-case'} x2=".24" y2="1">
          <stop stopColor={shell[0]} />
          <stop offset=".38" stopColor={shell[1]} />
          <stop offset="1" stopColor={shell[2]} />
        </linearGradient>
        <linearGradient id={id + '-edge'} x2=".25" y2="1">
          <stop stopColor="white" stopOpacity=".65" />
          <stop offset=".38" stopColor="white" stopOpacity=".08" />
          <stop offset=".64" stopOpacity=".03" />
          <stop offset="1" stopOpacity=".2" />
        </linearGradient>
      </defs>
      <g fill="#101627" stroke="#101627" strokeWidth="47" strokeLinejoin="round">
        {piecesInView.map(({ key, outline }) => <path key={key} d={outline} />)}
      </g>
      {piecesInView.map(({ key, stickers, center, matrix, outline }) => {
        const rim = 31 * camera.z / (camera.z - center.z)
        return (
          <g key={key} strokeLinejoin="round">
            <path d={outline} fill="#101627" stroke="#0c101b" strokeWidth={rim + 4} />
            <path d={outline} fill={fill('case')} stroke={fill('case')} strokeWidth={rim} />
            {stickers.map(({ index, face, normal }) => {
              const axis = new Vector3(...normal)
              const outward = axis.clone().applyMatrix4(matrix)
              const origin = center.clone().addScaledVector(outward, .49)
              if (camera.clone().sub(origin).dot(outward) <= 0) return null
              const color = (turn?.state ?? state)[index] as Face
              const path = square(origin, axis, matrix, .428, .185)
              const light = outward.y - .3 * outward.x
              const decorated = theme !== 'classic' && FACES.includes(color)
              const angle = decorated && turn && matrix === rotating
                ? settleAngle(face, turn.end) * turn.eased ** 2 : 0
              const size = stickers.length === 1 ? .94 : stickers.length === 2 ? .64 : .5
              return (
                <g key={index} data-face={face} data-index={index} cursor={onPaint ? 'crosshair' : onMove ? 'pointer' : undefined}>
                  <path d={path} fill={fill(color)} stroke="#0b101a" strokeWidth="11" paintOrder="stroke" />
                  {decorated && (
                    <g transform={tileMatrix(origin, face, matrix)} data-art={color} pointerEvents="none">
                      <use href={`#${id}-trim`} />
                      <use href={`#${id}-art-${color}`} transform={`rotate(${angle}) scale(${size})`}
                        opacity={stickers.length === 1 ? 1 : stickers.length === 2 ? .9 : .74} />
                    </g>
                  )}
                  <path d={path} fill={light > 0 ? '#fff' : '#15296a'} fillOpacity={Math.abs(light) * .08}
                    stroke={fill('edge')} strokeWidth="7" />
                  {!turn && highlightFace === face && (
                    <path d={path} fill="none" stroke="#ffeb70" strokeWidth="9" />
                  )}
                  {marks?.includes(index) && (
                    <g data-target={index} fill="none">
                      <path d={path} stroke="#663c04" strokeWidth="24" />
                      <path d={path} stroke="#ffdc38" strokeWidth="15" />
                    </g>
                  )}
                </g>
              )
            })}
          </g>
        )
      })}
      {arrow && !turn && !panning && <MoveArrow move={arrow} matrix={fixed} reduced={reducedMotion} />}
    </svg>
  )
}

export function PlayCube(props: PlayCubeProps) {
  return <CubeView key={props.resetKey} {...props} />
}
