import { describe, expect, it } from 'vitest'
import {
  buildFloatingArrows,
  computeScreenTangent,
  estimateAngularVelocity,
  matchDragOption,
  nxnLayerMovesForSticker,
  nxnTurnCandidates,
  projectReleaseAngle,
  rubberbandAngle,
  type Vec2Tuple,
  type Vec3Tuple,
} from './directTurn'

// Simple orthographic front-facing projection (+X right, +Y up -> -Y screen down)
const frontProject = ([x, y]: Vec3Tuple): Vec2Tuple => [x * 100, -y * 100]

describe('directTurn math engine', () => {
  it('computes accurate 2D screen tangents for R, U, F and rear/bottom faces', () => {
    // Front-right sticker at (1, 0, 1.49): R rotates clockwise around +X (-pi/2), moving front UP (-Y screen)
    const rDir = computeScreenTangent([1, 0, 1.49], [1, 0, 0], -Math.PI / 2, frontProject)
    expect(rDir).not.toBeNull()
    expect(rDir![0]).toBeCloseTo(0, 4)
    expect(rDir![1]).toBeCloseTo(-1, 4)

    // Front-top sticker at (0, 1, 1.49): U rotates clockwise around +Y (-pi/2), moving front LEFT (-X screen)
    const uDir = computeScreenTangent([0, 1, 1.49], [0, 1, 0], -Math.PI / 2, frontProject)
    expect(uDir).not.toBeNull()
    expect(uDir![0]).toBeCloseTo(-1, 4)
    expect(uDir![1]).toBeCloseTo(0, 4)

    // Front-bottom sticker at (0, -1, 1.49): D rotates +pi/2 around +Y, moving front RIGHT (+X screen)
    const dDir = computeScreenTangent([0, -1, 1.49], [0, 1, 0], Math.PI / 2, frontProject)
    expect(dDir).not.toBeNull()
    expect(dDir![0]).toBeCloseTo(1, 4)
    expect(dDir![1]).toBeCloseTo(0, 4)

    // Front-left sticker at (-1, 0, 1.49): L rotates +pi/2 around +X, moving front DOWN (+Y screen)
    const lDir = computeScreenTangent([-1, 0, 1.49], [1, 0, 0], Math.PI / 2, frontProject)
    expect(lDir).not.toBeNull()
    expect(lDir![0]).toBeCloseTo(0, 4)
    expect(lDir![1]).toBeCloseTo(1, 4)
  })

  it('maps 2x2, 3x3, 4x4 and 5x5 stickers to single, wide, or orbit layers', () => {
    // 2x2 top-front-right corner on F face -> R and U
    expect(nxnLayerMovesForSticker(2, [1, 1, 1], 'F').map(m => m.move).sort()).toEqual(['R', 'U'])

    // 3x3 center sticker -> empty (orbit)
    expect(nxnLayerMovesForSticker(3, [0, 0, 1], 'F')).toEqual([])
    // 3x3 bottom-left corner on F face -> D and L (all 6 faces supported!)
    expect(nxnLayerMovesForSticker(3, [-1, -1, 1], 'F').map(m => m.move).sort()).toEqual(['D', 'L'])

    // 4x4 outer corner -> R, U; inner-right & outer-top -> Rw, U; inner-both -> Rw, Uw
    expect(nxnLayerMovesForSticker(4, [3, 3, 3], 'F').map(m => m.move).sort()).toEqual(['R', 'U'])
    expect(nxnLayerMovesForSticker(4, [1, 3, 3], 'F').map(m => m.move).sort()).toEqual(['Rw', 'U'])
    expect(nxnLayerMovesForSticker(4, [1, 1, 3], 'F').map(m => m.move).sort()).toEqual(['Rw', 'Uw'])

    // 5x5 center -> empty; inner-right center row -> Rw only; outer-left bottom -> D, L
    expect(nxnLayerMovesForSticker(5, [0, 0, 4], 'F')).toEqual([])
    expect(nxnLayerMovesForSticker(5, [2, 0, 4], 'F').map(m => m.move)).toEqual(['Rw'])
    expect(nxnLayerMovesForSticker(5, [-4, -4, 4], 'F').map(m => m.move).sort()).toEqual(['D', 'L'])
  })

  it('matches drag direction cleanly and rubber-bands past a full step', () => {
    const candidates = nxnTurnCandidates(3, [1, 1, 1], 'F', [1, 1, 1.49], frontProject)
    expect(candidates).toHaveLength(2)

    const up = matchDragOption(4, -40, candidates)
    expect(up?.candidate.move).toBe('R')
    expect(up!.projectionPx).toBeGreaterThan(35)

    const right = matchDragOption(40, 3, candidates)
    expect(right?.candidate.move).toBe('U')
    expect(right!.projectionPx).toBeLessThan(-35)

    // Rubber-banding preserves angles within 90° and smoothly resists beyond 90°
    const step = -Math.PI / 2
    expect(rubberbandAngle(-0.8, step)).toBeCloseTo(-0.8, 5)
    const over = rubberbandAngle(-Math.PI, step)
    expect(Math.abs(over)).toBeGreaterThan(Math.PI / 2)
    expect(Math.abs(over)).toBeLessThan(Math.PI * 0.7)
  })

  it('projects flick velocity to commit small fast drags and cancels slow short drags', () => {
    const candidates = nxnTurnCandidates(2, [1, 1, 1], 'F', [1, 1, 1.0], frontProject)
    const rCand = candidates.find(c => c.move === 'R')!

    // Slow short drag (15% of 90°, zero velocity) -> cancels back to 0
    expect(projectReleaseAngle(rCand.stepRad * 0.15, 0, rCand)).toEqual({ move: null, targetAngle: 0 })

    // Fast flick in positive R direction (only 12% dragged, high negative rad/s matching stepRad < 0) -> commits R
    const flick = projectReleaseAngle(rCand.stepRad * 0.12, -5.5, rCand)
    expect(flick.move).toBe('R')
    expect(flick.targetAngle).toBe(rCand.stepRad)

    // Dragged > 42% slowly in reverse direction -> commits R'
    const slowReverse = projectReleaseAngle(-rCand.stepRad * 0.48, 0, rCand)
    expect(slowReverse.move).toBe("R'")
    expect(slowReverse.targetAngle).toBe(-rCand.stepRad)

    // Angular velocity estimation from recent pointer samples
    const vel = estimateAngularVelocity([
      { timeMs: 100, angle: 0 },
      { timeMs: 150, angle: -0.5 },
    ])
    expect(vel).toBeCloseTo(-10, 4)
  })

  it('builds clamped floating arrows for both directions of each candidate', () => {
    const candidates = nxnTurnCandidates(2, [1, 1, 1], 'F', [1, 1, 1.0], frontProject)
    const arrows = buildFloatingArrows(10, 10, candidates, 42, { width: 300, height: 300, padding: 20 })
    expect(arrows).toHaveLength(4)
    expect(arrows.map(a => a.move).sort()).toEqual(['R', "R'", 'U', "U'"])
    for (const a of arrows) {
      expect(a.x).toBeGreaterThanOrEqual(20)
      expect(a.y).toBeGreaterThanOrEqual(20)
      expect(a.x).toBeLessThanOrEqual(280)
      expect(a.y).toBeLessThanOrEqual(280)
    }
  })
})
