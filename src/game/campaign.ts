import { MARKET_POOL, STARTERS, STARTING_LINEUP } from '../data/players'
import type { Player } from '../types/game'
import { DIVISION_10_CONFIG, MARKET_CONFIG, SEASON_START_FUNDS, MATCH_CONFIG } from './config'
import type { CampaignSeed, DivisionConfig, Fixture, MatchResult, MatchSimulationConfig, MarketActionError, MarketConfig, SeasonClub, SeasonState, StandingsRow } from './domain'
import { deriveSeed, createSeededRandom } from './random'
import { buyMarketPlayer, openTransferMarket, rerollTransferMarket, sellBenchPlayer } from './market'
import { closeSeasonTransferWindow, createDivision10Season, resolveMatchday, resolvePromotionPlayoffRound } from './season'
import { simulateFixture } from './match'
import { calculatePositionWeightedOverall } from './player-rating'

export interface CampaignGame {
  fixture: Fixture
  result: MatchResult
}

export interface CampaignReport {
  kind: 'matchday' | 'promotion-playoff'
  label: string
  playerGame?: CampaignGame
  rivalGames: CampaignGame[]
  playerReward?: { outcome: 'win' | 'draw' | 'loss'; amount: number }
  playerBye?: boolean
  standings?: StandingsRow[]
  promotionWinnerClubId?: string
}

export type CampaignStep = { ok: true; season: SeasonState; report: CampaignReport } | { ok: false; error: 'wrong-phase' }
export type SeasonMarketAction = { ok: true; season: SeasonState } | { ok: false; error: MarketActionError }

const PLAYER_CLUB_ID = 'lower-league-fc'
const OPPONENTS = [
  { id: 'harbor-town', name: 'Harbor Town', strength: -3, manager: 'Mina Kovács', philosophy: 'Fast transitions', specialty: 'transition-attack' },
  { id: 'millgate-athletic', name: 'Millgate Athletic', strength: 0, manager: 'Theo Park', philosophy: 'Wide pressure', specialty: 'wide-overload' },
  { id: 'old-quarry', name: 'Old Quarry', strength: 3, manager: 'Samir Bell', philosophy: 'Midfield control', specialty: 'midfield-control' },
] as const

function boundedAttribute(value: number) {
  return Math.max(20, Math.min(99, value))
}

function opponentClub(id: string, name: string, strength: number, managerName: string, philosophy: string, specialtySynergyId: string): SeasonClub {
  const roster: Record<string, Player> = {}
  for (const starter of STARTERS) {
    const playerId = `${id}-${starter.id}`
    const surname = name.split(' ').at(-1) ?? 'Player'
    const attributes = {
      pace: boundedAttribute(starter.attributes.pace + strength),
      passing: boundedAttribute(starter.attributes.passing + strength),
      defending: boundedAttribute(starter.attributes.defending + strength),
      shooting: boundedAttribute(starter.attributes.shooting + strength),
      physical: boundedAttribute(starter.attributes.physical + strength),
      vision: boundedAttribute(starter.attributes.vision + strength),
    }
    roster[playerId] = {
      ...starter,
      id: playerId,
      name: `${starter.name.split(' ')[0]} ${surname}`,
      overall: calculatePositionWeightedOverall({ position: starter.position, attributes }),
      attributes,
    }
  }
  return {
    id, name, isPlayerClub: false, funds: 0,
    manager: { id: `manager-${id}`, name: managerName, preferredFormationId: '5-3-2', philosophy, specialtySynergyId },
    roster,
    squad: {
      formationId: '5-3-2',
      lineup: STARTING_LINEUP.map((slot) => ({ ...slot, playerId: `${id}-${slot.playerId}` })),
      benchPlayerIds: [],
    },
  }
}

export function createInitialCampaign(seed: CampaignSeed, marketConfig: MarketConfig = MARKET_CONFIG, playerPool: readonly Player[] = MARKET_POOL): SeasonState {
  const playerClub: SeasonClub = {
    id: PLAYER_CLUB_ID,
    name: 'Lower League FC',
    isPlayerClub: true,
    funds: SEASON_START_FUNDS,
    manager: { id: 'ari-navarro', name: 'Ari Navarro', preferredFormationId: '5-3-2', philosophy: 'Patient transitions', specialtySynergyId: 'controlled-build-up' },
    roster: Object.fromEntries(STARTERS.map((player) => [player.id, player])),
    squad: { formationId: '5-3-2', lineup: STARTING_LINEUP, benchPlayerIds: [] },
  }
  const clubs = [playerClub, ...OPPONENTS.map((opponent) => opponentClub(opponent.id, opponent.name, opponent.strength, opponent.manager, opponent.philosophy, opponent.specialty))]
  const season = createDivision10Season(seed, clubs, DIVISION_10_CONFIG)
  return openSeasonMarket(season, marketConfig, playerPool)
}

export function openSeasonMarket(season: SeasonState, marketConfig: MarketConfig = MARKET_CONFIG, playerPool: readonly Player[] = MARKET_POOL): SeasonState {
  if (season.phase !== 'season-start-market' && season.phase !== 'midseason-market') return season
  if (season.market) return season
  const playerClub = Object.values(season.clubs).find((club) => club.isPlayerClub)
  if (!playerClub) throw new RangeError('Campaign has no player club.')
  const kind = season.phase === 'season-start-market' ? 'season-start' : 'midseason'
  const random = createSeededRandom(deriveSeed(season.seed, `market:${kind}`))
  return {
    ...season,
    market: openTransferMarket(kind, playerPool, marketConfig, random, new Set(Object.keys(playerClub.roster))),
  }
}

export function closeMarketAndAdvance(season: SeasonState) {
  if (!season.market || (season.phase !== 'season-start-market' && season.phase !== 'midseason-market')) return season
  return closeSeasonTransferWindow(season)
}

function playerClubFor(season: SeasonState) {
  return Object.values(season.clubs).find((club) => club.isPlayerClub)
}

export function buySeasonMarketPlayer(season: SeasonState, playerId: string): SeasonMarketAction {
  const playerClub = playerClubFor(season)
  if (!season.market || !playerClub) return { ok: false, error: 'market-closed' }
  const result = buyMarketPlayer(playerClub, season.market, playerId)
  if (!result.ok) return result
  return { ok: true, season: { ...season, market: result.value.market, clubs: { ...season.clubs, [playerClub.id]: result.value.club } } }
}

export function rerollSeasonMarket(season: SeasonState, marketConfig: MarketConfig = MARKET_CONFIG, playerPool: readonly Player[] = MARKET_POOL): SeasonMarketAction {
  const playerClub = playerClubFor(season)
  if (!season.market || !playerClub) return { ok: false, error: 'market-closed' }
  const rerollSeed = deriveSeed(season.seed, `market:${season.market.kind}:reroll:${season.market.rerollIndex + 1}`)
  const result = rerollTransferMarket(playerClub, season.market, playerPool, marketConfig, createSeededRandom(rerollSeed))
  if (!result.ok) return result
  return { ok: true, season: { ...season, market: result.value.market, clubs: { ...season.clubs, [playerClub.id]: result.value.club } } }
}

export function sellSeasonBenchPlayer(season: SeasonState, playerId: string, marketConfig: MarketConfig = MARKET_CONFIG): SeasonMarketAction {
  const playerClub = playerClubFor(season)
  if (!season.market || !playerClub) return { ok: false, error: 'market-closed' }
  const result = sellBenchPlayer(playerClub, playerId, marketConfig)
  if (!result.ok) return result
  return { ok: true, season: { ...season, clubs: { ...season.clubs, [playerClub.id]: result.value } } }
}

export function simulateSeasonMatchday(
  season: SeasonState,
  divisionConfig: DivisionConfig = DIVISION_10_CONFIG,
  matchConfig: MatchSimulationConfig = MATCH_CONFIG,
  marketConfig: MarketConfig = MARKET_CONFIG,
  playerPool: readonly Player[] = MARKET_POOL,
): CampaignStep {
  if (!season.phase.startsWith('matchday-')) return { ok: false, error: 'wrong-phase' }
  const fixtures = season.fixtures.filter((fixture) => !fixture.isPromotionPlayoff && fixture.matchday === season.matchday)
  if (fixtures.length !== 2) return { ok: false, error: 'wrong-phase' }
  const games = fixtures.map((fixture) => {
    const seed = deriveSeed(season.seed, `fixture:${fixture.id}`)
    return {
      fixture,
      result: simulateFixture(fixture, season.clubs[fixture.homeClubId], season.clubs[fixture.awayClubId], seed, createSeededRandom(seed), matchConfig),
    }
  })
  const resolution = resolveMatchday(season, games.map((game) => game.result), divisionConfig, createSeededRandom(deriveSeed(season.seed, `playoff-bracket:${season.matchday}`)))
  if (!resolution) return { ok: false, error: 'wrong-phase' }
  const playerClubId = playerClubFor(season)?.id
  const playerGame = games.find(({ fixture }) => fixture.homeClubId === playerClubId || fixture.awayClubId === playerClubId)
  if (!playerGame) return { ok: false, error: 'wrong-phase' }
  let nextSeason = resolution.season
  if (nextSeason.phase === 'midseason-market') nextSeason = openSeasonMarket(nextSeason, marketConfig, playerPool)
  return {
    ok: true,
    season: nextSeason,
    report: {
      kind: 'matchday',
      label: `Matchday ${season.matchday}`,
      playerGame,
      rivalGames: games.filter((game) => game !== playerGame),
      playerReward: resolution.playerReward,
      standings: nextSeason.standings,
      promotionWinnerClubId: nextSeason.promotionWinnerClubId,
    },
  }
}

export function simulatePromotionRound(season: SeasonState, divisionConfig: DivisionConfig = DIVISION_10_CONFIG, matchConfig: MatchSimulationConfig = MATCH_CONFIG): CampaignStep {
  const playoff = season.promotionPlayoff
  if (season.phase !== 'promotion-playoff' || !playoff) return { ok: false, error: 'wrong-phase' }
  const games = playoff.fixtures.map((fixture) => {
    const seed = deriveSeed(season.seed, `fixture:${fixture.id}`)
    return {
      fixture,
      result: simulateFixture(fixture, season.clubs[fixture.homeClubId], season.clubs[fixture.awayClubId], seed, createSeededRandom(seed), matchConfig),
    }
  })
  const nextSeason = resolvePromotionPlayoffRound(season, games.map((game) => game.result), divisionConfig, createSeededRandom(deriveSeed(season.seed, `playoff-bracket:${playoff.round + 1}`)))
  if (!nextSeason) return { ok: false, error: 'wrong-phase' }
  const playerClubId = playerClubFor(season)?.id
  const playerGame = games.find(({ fixture }) => fixture.homeClubId === playerClubId || fixture.awayClubId === playerClubId)
  return {
    ok: true,
    season: nextSeason,
    report: {
      kind: 'promotion-playoff',
      label: `Promotion playoff · Round ${playoff.round}`,
      playerGame,
      rivalGames: games.filter((game) => game !== playerGame),
      playerBye: !playerGame && playoff.byeClubIds.includes(playerClubId ?? ''),
      standings: nextSeason.standings,
      promotionWinnerClubId: nextSeason.promotionWinnerClubId,
    },
  }
}

export function findPlayerClub(season: SeasonState) {
  return playerClubFor(season)
}

export function matchdayRewardAmount(report: CampaignReport) {
  return report.playerReward?.amount ?? 0
}
