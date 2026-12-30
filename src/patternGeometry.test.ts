import { puzzles } from 'cubing/puzzles'
import { Quaternion, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import {
  getPatternPuzzleModel,
  isStickerInPatternMove,
  patternTurnCandidatesForSticker,
  stickerColorForPatternState,
} from './patternGeometry'
import type { Vec2Tuple, Vec3Tuple } from './directTurn'

const orthoProject = ([x, y]: Vec3Tuple): Vec2Tuple => [x * 100, -y * 100]

describe('patternGeometry (Pyraminx & Skewb)', () => {
  it.each(['pyraminx', 'skewb'] as const)(
    'matches cubing.js kpuzzle piece moves and sticker colors for every move on %s',
    async kind => {
      const model = getPatternPuzzleModel(kind)
      const kp = await puzzles[kind].kpuzzle()
      const solved = kp.defaultPattern()

      for (const moveDef of model.moves) {
        const after = solved.applyMove(moveDef.move)
        const state = { puzzleId: kind, patternData: after.patternData }
        const q = new Quaternion().setFromAxisAngle(
          new Vector3(...moveDef.axis).normalize(),
          moveDef.stepRad,
        )

        let movedStickers = 0
        for (const sticker of model.stickers) {
          const inMove = isStickerInPatternMove(model, moveDef.move, sticker)
          const colorAfter = stickerColorForPatternState(model, state, sticker)
          if (!inMove) {
            expect(colorAfter).toBe(sticker.solvedColor)
            continue
          }
          movedStickers++
          // Rotate sticker backward by -stepRad to find where its new color came from
          const invPos = new Vector3(...sticker.center).applyQuaternion(q.clone().invert())
          let closest = model.stickers[0]!
          let bestDist = Infinity
          for (const other of model.stickers) {
            const d = invPos.distanceTo(new Vector3(...other.center))
            if (d < bestDist) {
              bestDist = d
              closest = other
            }
          }
          expect(bestDist).toBeLessThan(0.08)
          expect(colorAfter).toBe(closest.solvedColor)
        }
        expect(movedStickers).toBeGreaterThan(0)
      }
    },
  )

  it('produces clean non-overlapping turn candidates for Pyraminx tips, centers, edges and Skewb pieces', () => {
    const pyra = getPatternPuzzleModel('pyraminx')
    const tip = pyra.stickers.find(s => s.orbit === 'CORNERS2' && s.ord === 0)!
    const tipCands = patternTurnCandidatesForSticker(pyra, tip, orthoProject)
    expect(tipCands.map(c => c.move)).toEqual(['u'])

    const center = pyra.stickers.find(s => s.orbit === 'CORNERS' && s.ord === 2)!
    const centerCands = patternTurnCandidatesForSticker(pyra, center, orthoProject)
    expect(centerCands.map(c => c.move)).toEqual(['R'])

    const skewb = getPatternPuzzleModel('skewb')
    const uCorner = skewb.stickers.find(s => s.orbit === 'CORNERS' && s.ord === 6)!
    const uCands = patternTurnCandidatesForSticker(skewb, uCorner, orthoProject)
    expect(uCands.map(c => c.move)).toEqual(['U'])

    // Every single Skewb move U, R, L, B is reachable from at least one sticker
    const reachable = new Set<string>()
    for (const s of skewb.stickers) {
      for (const c of patternTurnCandidatesForSticker(skewb, s, orthoProject)) {
        reachable.add(c.move)
      }
    }
    expect([...reachable].sort()).toEqual(['B', 'L', 'R', 'U'])
  })
})
