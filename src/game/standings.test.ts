import { describe, expect, it } from 'vitest'
import type { Fixture, MatchResult } from './domain'
import { calculateStandings, promotionCandidates } from './standings'

function fixture(id: string, homeClubId: string, awayClubId: string): Fixture {
  return { id, matchday: 1, homeClubId, awayClubId, isPromotionPlayoff: false }
}

function result(entry: Fixture, homeGoals: number, awayGoals: number): MatchResult {
  return {
    fixtureId: entry.id, seed: entry.id, homeGoals, awayGoals, promotionPlayoff: false,
    homeBreakdown: { clubId: entry.homeClubId, attackStrength: 0, defenceStrength: 0, channels: [], factors: [] },
    awayBreakdown: { clubId: entry.awayClubId, attackStrength: 0, defenceStrength: 0, channels: [], factors: [] },
  }
}

describe('league standings', () => {
  it('ranks by points, then goal difference, then goals scored', () => {
    const fixtures = [
      fixture('a-b', 'a', 'b'), fixture('b-c', 'b', 'c'), fixture('c-d', 'c', 'd'),
      fixture('a-c', 'a', 'c'), fixture('a-d', 'a', 'd'), fixture('b-d', 'b', 'd'),
    ]
    const results = [
      result(fixtures[0], 3, 0), result(fixtures[1], 1, 0), result(fixtures[2], 1, 0),
      result(fixtures[3], 0, 2), result(fixtures[4], 1, 0), result(fixtures[5], 2, 0),
    ]

    const table = calculateStandings(['a', 'b', 'c', 'd'], fixtures, results, { pointsForWin: 3, pointsForDraw: 1 })
    expect(table.map((row) => row.clubId)).toEqual(['a', 'c', 'b', 'd'])
    expect(table[0]).toMatchObject({ points: 6, goalDifference: 2, goalsFor: 4 })
    expect(table[1]).toMatchObject({ points: 6, goalDifference: 2, goalsFor: 3 })
  })

  it('returns every club tied at the top after all configured tie-breakers', () => {
    const game = fixture('opening-draw', 'a', 'b')
    const table = calculateStandings(['a', 'b', 'c', 'd'], [game], [result(game, 0, 0)], { pointsForWin: 3, pointsForDraw: 1 })
    expect(promotionCandidates(table)).toEqual(['a', 'b'])
  })
})
