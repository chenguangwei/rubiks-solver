import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Quaternion, Vector3, type Group } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { Vec2Tuple, Vec3Tuple } from './directTurn'
import type { ProjectionBridgeApi } from './useR3FDirectTurn'

/**
 * Inside-Canvas helper that exposes Three.js camera projection to the outer
 * HTML <DirectGizmo /> overlay and smoothly syncs OrbitControls enable state.
 */
export function DirectProjectionBridge({
  apiRef,
  orbitRef,
  orbitLocked,
  onOrbitMove,
}: {
  apiRef: React.MutableRefObject<ProjectionBridgeApi | null>
  orbitRef: React.RefObject<OrbitControlsImpl | null>
  orbitLocked: boolean
  onOrbitMove?: () => void
}) {
  const { camera, size } = useThree()
  const tmp = useRef(new Vector3())

  useEffect(() => {
    apiRef.current = {
      project: (point: Vec3Tuple): Vec2Tuple => {
        tmp.current.set(point[0], point[1], point[2]).project(camera)
        return [
          (tmp.current.x * 0.5 + 0.5) * size.width,
          (-tmp.current.y * 0.5 + 0.5) * size.height,
        ]
      },
      width: size.width,
      height: size.height,
    }
  }, [apiRef, camera, size.width, size.height])

  useEffect(() => {
    const controls = orbitRef.current
    if (controls) controls.enabled = !orbitLocked
  }, [orbitRef, orbitLocked])

  useEffect(() => {
    const controls = orbitRef.current
    if (!controls || !onOrbitMove) return
    const handleStart = () => onOrbitMove()
    controls.addEventListener('start', handleStart)
    return () => {
      controls.removeEventListener('start', handleStart)
    }
  }, [orbitRef, onOrbitMove])

  return null
}

/**
 * Animates a rotating layer group around an arbitrary 3D axis in real time
 * during drag or spring-back without causing React re-renders on every frame.
 */
export function LiveRotatingGroup({
  axis,
  angleRef,
  children,
}: {
  axis: Vec3Tuple
  angleRef: React.RefObject<number>
  children: React.ReactNode
}) {
  const groupRef = useRef<Group>(null)
  const axisVec = useRef(new Vector3(axis[0], axis[1], axis[2]).normalize())
  const quat = useRef(new Quaternion())

  useEffect(() => {
    axisVec.current.set(axis[0], axis[1], axis[2]).normalize()
  }, [axis])

  useFrame(() => {
    const g = groupRef.current
    if (!g) return
    quat.current.setFromAxisAngle(axisVec.current, angleRef.current)
    g.quaternion.copy(quat.current)
  })

  return <group ref={groupRef}>{children}</group>
}
