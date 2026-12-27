import type { Player } from '../types/game'
import type { MarketActionResult, MarketConfig, MarketWindowKind, RandomSource, SeasonClub, TransferMarketState } from './domain'

const RARITY_ORDER: readonly Player['rarity'][] = ['Common', 'Uncommon', 'Rare', 'Elite']

function priceFor(player: Player, config: MarketConfig): number | undefined {
  return config.priceByPlayerId[player.id]
}

function chooseEligiblePlayer(players: readonly Player[], config: MarketConfig, random: RandomSource): Player {
  const candidatesByRarity = new Map<Player['rarity'], Player[]>()
  for (const player of players) {
    const candidates = candidatesByRarity.get(player.rarity) ?? []
    candidates.push(player)
    candidatesByRarity.set(player.rarity, candidates)
  }
  const eligibleRarities = RARITY_ORDER
    .filter((rarity) => (candidatesByRarity.get(rarity)?.length ?? 0) > 0)
    .map((rarity) => ({ rarity, weight: config.rarityWeights[rarity] }))
    .filter(({ weight }) => Number.isFinite(weight) && weight > 0)
  const totalWeight = eligibleRarities.reduce((sum, entry) => sum + entry.weight, 0)
  if (totalWeight <= 0) throw new RangeError('Market rarity weights must include a positive weight.')

  let ticket = random.next() * totalWeight
  for (const entry of eligibleRarities) {
    ticket -= entry.weight
    if (ticket < 0) {
      const candidates = candidatesByRarity.get(entry.rarity)!
      return candidates[random.integer(0, candidates.length - 1)]
    }
  }
  const finalRarity = eligibleRarities.at(-1)!.rarity
  const finalCandidates = candidatesByRarity.get(finalRarity)!
  return finalCandidates[random.integer(0, finalCandidates.length - 1)]
}

function generateOffers(
  playerPool: readonly Player[],
  config: MarketConfig,
  random: RandomSource,
  excludedPlayerIds: ReadonlySet<string>,
): TransferMarketState['offers'] {
  const seenIds = new Set<string>()
  const available = playerPool.filter((player) => {
    const rarityWeight = config.rarityWeights[player.rarity]
    if (
      seenIds.has(player.id)
      || excludedPlayerIds.has(player.id)
      || priceFor(player, config) === undefined
      || !Number.isFinite(rarityWeight)
      || rarityWeight <= 0
    ) return false
    seenIds.add(player.id)
    return true
  })
  if (available.length < config.offersPerWindow) return []

  const offers: TransferMarketState['offers'] = []
  for (let count = 0; count < config.offersPerWindow; count += 1) {
    const player = chooseEligiblePlayer(available, config, random)
    available.splice(available.findIndex((candidate) => candidate.id === player.id), 1)
    offers.push({ player, price: priceFor(player, config)! })
  }
  return offers
}

export function openTransferMarket(
  kind: MarketWindowKind,
  playerPool: readonly Player[],
  config: MarketConfig,
  random: RandomSource,
  ownedPlayerIds: ReadonlySet<string> = new Set(),
): TransferMarketState {
  const offers = generateOffers(playerPool, config, random, ownedPlayerIds)
  if (offers.length !== config.offersPerWindow) {
    throw new RangeError('Market pool does not contain enough unowned players for this window.')
  }
  return { kind, rerollIndex: 0, offers }
}

export function rerollTransferMarket(
  club: SeasonClub,
  market: TransferMarketState,
  playerPool: readonly Player[],
  config: MarketConfig,
  random: RandomSource,
): MarketActionResult<{ club: SeasonClub; market: TransferMarketState }> {
  if (market.rerollIndex >= config.rerollLimit) return { ok: false, error: 'reroll-limit-reached' }
  if (club.funds < config.rerollCost) return { ok: false, error: 'insufficient-funds' }

  const excluded = new Set([
    ...Object.keys(club.roster),
    ...market.offers.map((offer) => offer.player.id),
  ])
  const offers = generateOffers(playerPool, config, random, excluded)
  if (offers.length !== config.offersPerWindow) return { ok: false, error: 'market-pool-exhausted' }

  return {
    ok: true,
    value: {
      club: { ...club, funds: club.funds - config.rerollCost },
      market: { ...market, rerollIndex: market.rerollIndex + 1, offers },
    },
  }
}

export function buyMarketPlayer(
  club: SeasonClub,
  market: TransferMarketState,
  playerId: string,
): MarketActionResult<{ club: SeasonClub; market: TransferMarketState }> {
  const offer = market.offers.find((entry) => entry.player.id === playerId)
  if (!offer) return { ok: false, error: 'offer-not-found' }
  if (club.roster[playerId]) return { ok: false, error: 'player-already-owned' }
  if (club.squad.benchPlayerIds.length >= 3) return { ok: false, error: 'bench-full' }
  if (club.funds < offer.price) return { ok: false, error: 'insufficient-funds' }

  return {
    ok: true,
    value: {
      club: {
        ...club,
        funds: club.funds - offer.price,
        roster: { ...club.roster, [playerId]: offer.player },
        squad: { ...club.squad, benchPlayerIds: [...club.squad.benchPlayerIds, playerId] },
      },
      market: { ...market, offers: market.offers.filter((entry) => entry.player.id !== playerId) },
    },
  }
}

export function sellBenchPlayer(
  club: SeasonClub,
  playerId: string,
  config: MarketConfig,
): MarketActionResult<SeasonClub> {
  if (!club.squad.benchPlayerIds.includes(playerId)) return { ok: false, error: 'player-not-on-bench' }
  const player = club.roster[playerId]
  if (!player) return { ok: false, error: 'player-not-on-bench' }
  const originalPrice = config.priceByPlayerId[playerId]
  if (originalPrice === undefined) return { ok: false, error: 'player-price-missing' }
  const saleValue = Math.floor(originalPrice * config.sellValueMultiplier)
  const { [playerId]: _removedPlayer, ...roster } = club.roster

  return {
    ok: true,
    value: {
      ...club,
      funds: club.funds + saleValue,
      roster,
      squad: { ...club.squad, benchPlayerIds: club.squad.benchPlayerIds.filter((id) => id !== playerId) },
    },
  }
}
