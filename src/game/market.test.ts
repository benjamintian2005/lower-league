import { describe, expect, it } from 'vitest'
import { MARKET_POOL, STARTERS, STARTING_LINEUP } from '../data/players'
import type { MarketConfig, SeasonClub, TransferMarketState } from './domain'
import { MARKET_CONFIG } from './config'
import { buyMarketPlayer, openTransferMarket, rerollTransferMarket, sellBenchPlayer } from './market'
import { createSeededRandom } from './random'

function createClub(overrides: Partial<SeasonClub> = {}): SeasonClub {
  return {
    id: 'lower-league-fc',
    name: 'Lower League FC',
    isPlayerClub: true,
    funds: 48,
    manager: { id: 'ari-navarro', name: 'Ari Navarro', preferredFormationId: '5-3-2', philosophy: 'Patient transitions', specialtySynergyId: 'controlled-build-up' },
    roster: Object.fromEntries(STARTERS.map((player) => [player.id, player])),
    squad: { formationId: '5-3-2', lineup: STARTING_LINEUP, benchPlayerIds: [] },
    ...overrides,
  }
}

function market(seed: string, owned: ReadonlySet<string> = new Set()): TransferMarketState {
  return openTransferMarket('season-start', MARKET_POOL, MARKET_CONFIG, createSeededRandom(seed), owned)
}

describe('transfer market rules', () => {
  it('creates four unique offers reproducibly from a seed', () => {
    const first = market('opening-window')
    const replay = market('opening-window')

    expect(first.offers).toHaveLength(MARKET_CONFIG.offersPerWindow)
    expect(first.offers.map((offer) => offer.player.id)).toEqual(replay.offers.map((offer) => offer.player.id))
    expect(new Set(first.offers.map((offer) => offer.player.id)).size).toBe(4)
  })

  it('applies rarity weights to eligible rarity tiers rather than multiplying by pool size', () => {
    const commonTemplate = MARKET_POOL.find((player) => player.rarity === 'Common')!
    const rareTemplate = MARKET_POOL.find((player) => player.rarity === 'Rare')!
    const candidates = [
      ...Array.from({ length: 10 }, (_, index) => ({ ...commonTemplate, id: `weighted-common-${index}` })),
      { ...rareTemplate, id: 'weighted-rare' },
    ]
    const config: MarketConfig = {
      ...MARKET_CONFIG,
      offersPerWindow: 1,
      rarityWeights: { Common: 1, Uncommon: 0, Rare: 1, Elite: 0 },
      priceByPlayerId: Object.fromEntries(candidates.map((player) => [player.id, 1])),
    }
    let commonOffers = 0
    const samples = 1000
    for (let index = 0; index < samples; index += 1) {
      const offer = openTransferMarket('season-start', candidates, config, createSeededRandom(`tier-weight-${index}`)).offers[0]
      if (offer.player.rarity === 'Common') commonOffers += 1
    }

    expect(commonOffers).toBeGreaterThan(450)
    expect(commonOffers).toBeLessThan(550)
  })

  it('omits rarity tiers without eligible candidates and ignores unpriced or duplicate candidates', () => {
    const common = MARKET_POOL.find((player) => player.rarity === 'Common')!
    const rare = MARKET_POOL.find((player) => player.rarity === 'Rare')!
    const config: MarketConfig = {
      ...MARKET_CONFIG,
      offersPerWindow: 1,
      rarityWeights: { Common: 1, Uncommon: 2, Rare: 8, Elite: 0 },
      priceByPlayerId: { [common.id]: 3, [rare.id]: 3 },
    }

    for (let index = 0; index < 20; index += 1) {
      const onlyCommon = openTransferMarket('season-start', [common], config, createSeededRandom(`available-tier-${index}`))
      expect(onlyCommon.offers[0].player.id).toBe(common.id)
    }

    const fourUnique = [common, { ...common, id: 'eligible-common-copy' }, rare,
      { ...rare, id: 'eligible-rare-copy' }, { ...common, id: 'unpriced', price: undefined }]
    config.offersPerWindow = 4
    config.priceByPlayerId['eligible-common-copy'] = 3
    config.priceByPlayerId['eligible-rare-copy'] = 3
    const offers = openTransferMarket('season-start', [...fourUnique, common], config, createSeededRandom('eligible-deduplication'))
    expect(offers.offers).toHaveLength(4)
    expect(new Set(offers.offers.map((offer) => offer.player.id)).size).toBe(4)
    expect(offers.offers.some((offer) => offer.player.id === 'unpriced')).toBe(false)

    const zeroWeightConfig: MarketConfig = {
      ...config,
      offersPerWindow: 2,
      rarityWeights: { Common: 1, Uncommon: 0, Rare: 0, Elite: 0 },
    }
    expect(() => openTransferMarket('season-start', [common, rare], zeroWeightConfig, createSeededRandom('zero-weight-tier'))).toThrow(RangeError)
  })

  it('rerolls with a scoped random stream, charges the configured cost, and excludes owned/current offers', () => {
    const club = createClub()
    const initial = market('first-roll', new Set(Object.keys(club.roster)))
    const rerolled = rerollTransferMarket(club, initial, MARKET_POOL, MARKET_CONFIG, createSeededRandom('first-reroll'))

    expect(rerolled.ok).toBe(true)
    if (!rerolled.ok) return
    expect(rerolled.value.club.funds).toBe(club.funds - MARKET_CONFIG.rerollCost)
    expect(rerolled.value.market.rerollIndex).toBe(1)
    expect(rerolled.value.market.offers).toHaveLength(4)
    expect(rerolled.value.market.offers.some((offer) => club.roster[offer.player.id])).toBe(false)
    expect(rerolled.value.market.offers.some((offer) => initial.offers.some((old) => old.player.id === offer.player.id))).toBe(false)
  })

  it('buys an offer into the bench and deducts its configured price', () => {
    const club = createClub()
    const current = market('purchase-window', new Set(Object.keys(club.roster)))
    const offer = current.offers[0]
    const result = buyMarketPlayer(club, current, offer.player.id)

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.club.funds).toBe(48 - offer.price)
    expect(result.value.club.squad.benchPlayerIds).toEqual([offer.player.id])
    expect(result.value.club.roster[offer.player.id]).toEqual(offer.player)
    expect(result.value.market.offers).toHaveLength(3)
    expect(club.funds).toBe(48)
  })

  it('rejects unaffordable buys, full benches, and sales of starters', () => {
    const club = createClub()
    const current = market('validation-window', new Set(Object.keys(club.roster)))
    const offer = current.offers[0]

    expect(buyMarketPlayer({ ...club, funds: 0 }, current, offer.player.id)).toEqual({ ok: false, error: 'insufficient-funds' })
    expect(buyMarketPlayer({ ...club, squad: { ...club.squad, benchPlayerIds: ['a', 'b', 'c'] } }, current, offer.player.id)).toEqual({ ok: false, error: 'bench-full' })
    expect(sellBenchPlayer(club, STARTING_LINEUP[0].playerId, MARKET_CONFIG)).toEqual({ ok: false, error: 'player-not-on-bench' })
  })

  it('sells a bench player for the configured value and enforces reroll limits', () => {
    const club = createClub()
    const current = market('sale-window', new Set(Object.keys(club.roster)))
    const purchased = buyMarketPlayer(club, current, current.offers[0].player.id)
    expect(purchased.ok).toBe(true)
    if (!purchased.ok) return

    const playerId = purchased.value.club.squad.benchPlayerIds[0]
    const price = current.offers[0].price
    const sold = sellBenchPlayer(purchased.value.club, playerId, MARKET_CONFIG)
    expect(sold.ok).toBe(true)
    if (sold.ok) {
      expect(sold.value.funds).toBe(48 - price + Math.floor(price * MARKET_CONFIG.sellValueMultiplier))
      expect(sold.value.roster[playerId]).toBeUndefined()
    }

    let rerolled = rerollTransferMarket(club, current, MARKET_POOL, MARKET_CONFIG, createSeededRandom('reroll-1'))
    expect(rerolled.ok).toBe(true)
    if (!rerolled.ok) return
    rerolled = rerollTransferMarket(rerolled.value.club, rerolled.value.market, MARKET_POOL, MARKET_CONFIG, createSeededRandom('reroll-2'))
    expect(rerolled.ok).toBe(true)
    if (!rerolled.ok) return
    expect(rerollTransferMarket(rerolled.value.club, rerolled.value.market, MARKET_POOL, MARKET_CONFIG, createSeededRandom('reroll-3'))).toEqual({ ok: false, error: 'reroll-limit-reached' })
  })
})
