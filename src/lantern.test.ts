import { describe, expect, it } from 'vitest'
import { festivalCode, lampColors, lampCount, lampState, newFestival, playerFor,
  playTurn, readFestival, rounds } from './lantern'
import { applyMoves, isReachableState } from './solver-core'

describe('cooperative lantern festival', () => {
  it('lights all twelve with exactly 24 legal front, right and top turns', () => {
    expect(rounds).toHaveLength(lampCount)
    expect(rounds.flatMap(r => r.moves)).toHaveLength(24)
    for (const [index, round] of rounds.entries()) {
      expect(isReachableState(round.start)).toBe(true)
      expect(isReachableState(round.goal)).toBe(true)
      expect(round.start.slice(18, 27)).not.toBe(round.goal.slice(18, 27))
      expect(round.moves).toHaveLength(1 + Math.floor(index / 4))
      for (const move of round.moves) expect(move).toMatch(/^[RUF]'?$/)
      expect(applyMoves(round.start, round.moves)).toBe(round.goal)
    }
  })

  it('persists the color, turn and player across every handoff and team size', () => {
    for (let players = 2; players <= 12; players++) {
      let game = newFestival(players)
      const artists = new Set<number>()
      for (const [i, round] of rounds.entries()) {
        const color = players === 12 ? 4 : i % lampColors.length
        game = { ...game, color }
        artists.add(playerFor(game, i))
        for (const move of round.moves) {
          const code = festivalCode(game)
          expect(readFestival(code.toLowerCase())).toEqual(game)
          expect(readFestival('https://example.com/rubiks-solver/?mode=lantern#lantern=' + code)).toEqual(game)
          expect(readFestival('https://example.com/?mode=lantern#lantern=' + code)).toEqual(game)
          expect(lampState(game)).toBe(applyMoves(round.start, round.moves.slice(0, game.step)))
          expect(playTurn(game, 'B')).toBeNull()
          game = playTurn(game, move)!
        }
        expect(game.lights).toHaveLength(i + 1)
        expect(game.lights[i]).toBe(color)
      }
      expect(artists.size).toBe(players)
      expect(readFestival(festivalCode(game))).toEqual(game)
      expect(playTurn(game, 'F')).toBeNull()
    }
  })

  it('rejects corrupt or impossible snapshots', () => {
    const start = newFestival(2)
    const code = festivalCode(start)
    for (const value of ['', '#lantern=', '222', 'L000', 'L'.repeat(300),
      festivalCode({ ...start, step: 1 }), festivalCode({ ...start, lights: Array(13).fill(0) }),
      code.slice(0, -1) + (code.endsWith('A') ? 'B' : 'A')]) {
      expect(readFestival(value)).toBeNull()
    }
  })
})
