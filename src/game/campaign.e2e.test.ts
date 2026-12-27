import { describe, expect, it } from 'vitest'
import { MATCH_CONFIG } from './config'
import {
  buySeasonMarketPlayer,
  closeMarketAndAdvance,
  createInitialCampaign,
  simulatePromotionRound,
  simulateSeasonMatchday,
} from './campaign'

describe('Division 10 season end-to-end', () => {
  it('plays all three matchdays, earns immediate rewards, and promotes the clear winner', () => {
    let season = createInitialCampaign('e2e-direct-promotion')
    const firstOffer = season.market!.offers[0]
    const signing = buySeasonMarketPlayer(season, firstOffer.player.id)
    expect(signing.ok).toBe(true)
    if (!signing.ok) return
    season = closeMarketAndAdvance(signing.season)

    const guaranteedWinnerConfig = {
      ...MATCH_CONFIG,
      chanceEventsPerSide: 1,
      baseChanceProbability: 0.5,
      chanceProbabilityPerStrengthPoint: 100,
      minChanceProbability: 0,
      maxChanceProbability: 1,
      randomStrengthSwing: 0,
    }
    season = {
      ...season,
      clubs: Object.fromEntries(Object.entries(season.clubs).map(([clubId, opponent]) => [clubId, opponent.isPlayerClub ? opponent : {
        ...opponent,
        roster: Object.fromEntries(Object.entries(opponent.roster).map(([playerId, player]) => [playerId, {
          ...player,
          overall: 20,
          attributes: { pace: 20, passing: 20, defending: 20, shooting: 20, physical: 20, vision: 20 },
        }])),
      }])),
    }
    const first = simulateSeasonMatchday(season, undefined, guaranteedWinnerConfig)
    expect(first.ok).toBe(true)
    if (!first.ok) return
    expect(first.season.results).toHaveLength(2)
    expect(first.report.playerReward?.outcome).toBe('win')
    expect(first.season.market?.kind).toBe('midseason')
    season = closeMarketAndAdvance(first.season)

    const second = simulateSeasonMatchday(season, undefined, guaranteedWinnerConfig)
    expect(second.ok).toBe(true)
    if (!second.ok) return
    expect(second.season.results).toHaveLength(4)
    expect(second.season.market).toBeUndefined()
    season = second.season

    const third = simulateSeasonMatchday(season, undefined, guaranteedWinnerConfig)
    expect(third.ok).toBe(true)
    if (!third.ok) return
    season = third.season
    expect(season.results.filter((result) => !result.promotionPlayoff)).toHaveLength(6)
    expect(season.phase).toBe('season-complete')
    expect(season.promotionWinnerClubId).toBe('lower-league-fc')
    expect(season.standings?.[0].clubId).toBe('lower-league-fc')
    expect(season.standings?.every((row) => row.played === 3)).toBe(true)
    expect(season.clubs['lower-league-fc'].funds).toBe(48 - firstOffer.price + 3 * 8 + 24)
  })

  it('resolves a four-way first-place tie through seeded playoff rounds', () => {
    const noGoalsConfig = {
      ...MATCH_CONFIG,
      baseChanceProbability: 0,
      chanceProbabilityPerStrengthPoint: 0,
      minChanceProbability: 0,
      maxChanceProbability: 0,
      randomStrengthSwing: 0,
    }
    let season = closeMarketAndAdvance(createInitialCampaign('e2e-promotion-playoff'))
    const first = simulateSeasonMatchday(season, undefined, noGoalsConfig)
    expect(first.ok).toBe(true)
    if (!first.ok) return
    season = first.season
    season = closeMarketAndAdvance(season)
    const second = simulateSeasonMatchday(season, undefined, noGoalsConfig)
    expect(second.ok).toBe(true)
    if (!second.ok) return
    season = second.season
    const third = simulateSeasonMatchday(season, undefined, noGoalsConfig)
    expect(third.ok).toBe(true)
    if (!third.ok) return
    season = third.season
    expect(season.phase).toBe('promotion-playoff')
    expect(season.promotionCandidateIds).toHaveLength(4)

    for (let round = 0; season.phase === 'promotion-playoff' && round < 3; round += 1) {
      const playoffResult = simulatePromotionRound(season, undefined, noGoalsConfig)
      expect(playoffResult.ok).toBe(true)
      if (!playoffResult.ok) return
      season = playoffResult.season
    }
    expect(season.phase).toBe('season-complete')
    expect(season.promotionWinnerClubId).toBeTruthy()
    expect(season.results.filter((result) => result.promotionPlayoff)).toHaveLength(3)
  })
})
