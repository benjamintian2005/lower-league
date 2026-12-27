import { describe, expect, it } from 'vitest'
import { createInitialCampaign, closeMarketAndAdvance, simulateSeasonMatchday, buySeasonMarketPlayer, sellSeasonBenchPlayer } from './campaign'

describe('campaign integration', () => {
  it('opens a reproducible season-start market over four clubs and an initial squad', () => {
    const first = createInitialCampaign('campaign-seed')
    const second = createInitialCampaign('campaign-seed')

    expect(Object.keys(first.clubs)).toHaveLength(4)
    expect(first.phase).toBe('season-start-market')
    expect(first.market?.kind).toBe('season-start')
    expect(first.market?.offers.map((offer) => offer.player.id)).toEqual(second.market?.offers.map((offer) => offer.player.id))
    expect(first.clubs['lower-league-fc'].squad.lineup).toHaveLength(11)
    expect(first.clubs['lower-league-fc'].squad.benchPlayerIds).toHaveLength(0)
  })

  it('simulates both matchday fixtures, awards the player reward, and opens the midseason market', () => {
    const season = closeMarketAndAdvance(createInitialCampaign('season-run'))
    const first = simulateSeasonMatchday(season)
    const second = simulateSeasonMatchday(season)

    expect(first.ok).toBe(true)
    expect(second.ok).toBe(true)
    if (!first.ok || !second.ok) return
    expect(first.season.results).toHaveLength(2)
    expect(first.report.rivalGames).toHaveLength(1)
    expect(first.season.phase).toBe('midseason-market')
    expect(first.season.market?.kind).toBe('midseason')
    expect(first.season.clubs['lower-league-fc'].funds).toBe(48 + first.report.playerReward!.amount)
    expect(first).toEqual(second)
  })

  it('limits sales to bench players and updates ownership and funds when a signing is sold', () => {
    const season = createInitialCampaign('market-rules')
    const starterSale = sellSeasonBenchPlayer(season, 'ivo-markovic')
    expect(starterSale).toMatchObject({ ok: false, error: 'player-not-on-bench' })

    const offerId = season.market!.offers[0].player.id
    const bought = buySeasonMarketPlayer(season, offerId)
    expect(bought.ok).toBe(true)
    if (!bought.ok) return
    const sold = sellSeasonBenchPlayer(bought.season, offerId)
    expect(sold.ok).toBe(true)
    if (!sold.ok) return
    expect(sold.season.clubs['lower-league-fc'].roster[offerId]).toBeUndefined()
    expect(sold.season.clubs['lower-league-fc'].squad.benchPlayerIds).not.toContain(offerId)
  })
})
