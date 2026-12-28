import { describe, expect, it } from 'vitest'
import { MARKET_POOL, PLAYER_RATING_RECONCILIATION, STARTERS } from '../data/players'
import { POSITIONS } from '../types/game'
import { MARKET_CONFIG } from './config'
import { calculatePositionWeightedOverall, SLOT_ATTRIBUTE_WEIGHTS } from './player-rating'

describe('position-weighted player overall', () => {
  it('derives every displayed starter and market rating from the underlying attributes', () => {
    for (const player of [...STARTERS, ...MARKET_POOL]) {
      expect(player.overall).toBe(calculatePositionWeightedOverall(player))
    }
    expect(Object.keys(SLOT_ATTRIBUTE_WEIGHTS)).toHaveLength(7)
  })

  it('keeps an audit trail of differences from the previously displayed ratings', () => {
    expect(PLAYER_RATING_RECONCILIATION).toHaveLength(STARTERS.length + MARKET_POOL.length)
    expect(PLAYER_RATING_RECONCILIATION.every((entry) => entry.difference === entry.calculatedOverall - entry.declaredOverall)).toBe(true)
    expect(PLAYER_RATING_RECONCILIATION.some((entry) => entry.difference !== 0)).toBe(true)
  })

  it('keeps starter sale values at their pre-reconciliation balance', () => {
    for (const player of STARTERS) {
      const priorRating = PLAYER_RATING_RECONCILIATION.find((entry) => entry.id === player.id)!.declaredOverall
      expect(MARKET_CONFIG.priceByPlayerId[player.id]).toBe(Math.round(priorRating / 4))
    }
  })

  it('supports every established natural position with a bounded deterministic rating', () => {
    const attributes = { pace: 70, passing: 70, defending: 70, shooting: 70, physical: 70, vision: 70 }
    for (const position of POSITIONS) {
      const player = { position, attributes }
      expect(calculatePositionWeightedOverall(player)).toBe(70)
    }
  })
})
