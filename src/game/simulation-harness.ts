import type { FootballAttributes, Player, PlayerRole } from '../types/game'
import { createInitialCampaign, closeMarketAndAdvance, simulatePromotionRound, simulateSeasonMatchday } from './campaign'
import type { CampaignGame } from './campaign'
import { DIVISION_10_CONFIG, MARKET_CONFIG, MATCH_CONFIG } from './config'
import type { DivisionConfig, Fixture, MatchFactorKind, MatchSimulationConfig, MarketConfig, SeasonClub, SeasonState } from './domain'
import { createSeededRandom, deriveSeed } from './random'
import { simulateFixture } from './match'
import { calculatePositionWeightedOverall } from './player-rating'
import { evaluateSynergies } from './synergies'

export interface TeamExperimentAdjustment {
  /** Add this amount to every attribute, or specify per-attribute adjustments. */
  attributeDelta?: number | Partial<FootballAttributes>
  /** Override roles by player id to compare role-combination configurations. */
  roleOverrides?: Record<string, PlayerRole>
}

export interface MatchExperimentOptions {
  seed: string
  iterations: number
  homeAdjustment?: TeamExperimentAdjustment
  awayAdjustment?: TeamExperimentAdjustment
  matchConfig?: MatchSimulationConfig
}

export interface OutcomeSummary {
  wins: number
  draws: number
  losses: number
  winRate: number
  drawRate: number
  lossRate: number
  averageGoalsFor: number
  averageGoalsAgainst: number
  averageGoalDifference: number
}

export interface MatchExperimentReport {
  kind: 'match-experiment'
  seed: string
  iterations: number
  configuration: {
    homeClubId: string
    awayClubId: string
    homeAdjustment: TeamExperimentAdjustment
    awayAdjustment: TeamExperimentAdjustment
    matchConfig: MatchSimulationConfig
  }
  outcome: OutcomeSummary
  averageStrength: { attack: number; defence: number }
  averageFactors: Record<MatchFactorKind, number>
  synergyStagesByRecipe: Record<string, { Dormant: number; Emerging: number; Activated: number }>
}

export interface SeasonExperimentOptions {
  seed: string
  iterations: number
  playerAdjustment?: TeamExperimentAdjustment
  divisionConfig?: DivisionConfig
  marketConfig?: MarketConfig
  matchConfig?: MatchSimulationConfig
}

export interface SeasonExperimentReport {
  kind: 'season-experiment'
  seed: string
  iterations: number
  configuration: {
    playerClubId: string
    playerAdjustment: TeamExperimentAdjustment
    divisionConfig: DivisionConfig
    marketConfig: MarketConfig
    matchConfig: MatchSimulationConfig
  }
  matchOutcomes: Omit<OutcomeSummary, 'averageGoalsFor' | 'averageGoalsAgainst' | 'averageGoalDifference'>
  promotion: {
    promotedSeasons: number
    promotionRate: number
    directPromotions: number
    playoffPromotions: number
    averageFinalPoints: number
    finalPositionCounts: Record<string, number>
  }
}

const PLAYER_CLUB_ID = 'lower-league-fc'
const RIVAL_CLUB_ID = 'harbor-town'
const MATCH_FACTOR_KINDS: MatchFactorKind[] = ['attributes', 'position-fit', 'roles', 'traits', 'synergy', 'manager', 'randomness']

function round(value: number, digits = 4) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function adjustedAttribute(value: number, delta: number) {
  return Math.max(20, Math.min(99, value + delta))
}

function adjustedClub(club: SeasonClub, adjustment: TeamExperimentAdjustment = {}): SeasonClub {
  const roster = Object.fromEntries(Object.values(club.roster).map((player) => {
    const getDelta = (key: keyof FootballAttributes) => typeof adjustment.attributeDelta === 'number'
      ? adjustment.attributeDelta
      : adjustment.attributeDelta?.[key] ?? 0
    const attributes = {
      pace: adjustedAttribute(player.attributes.pace, getDelta('pace')),
      passing: adjustedAttribute(player.attributes.passing, getDelta('passing')),
      defending: adjustedAttribute(player.attributes.defending, getDelta('defending')),
      shooting: adjustedAttribute(player.attributes.shooting, getDelta('shooting')),
      physical: adjustedAttribute(player.attributes.physical, getDelta('physical')),
      vision: adjustedAttribute(player.attributes.vision, getDelta('vision')),
    }
    const updatedPlayer: Player = {
      ...player,
      attributes,
      overall: calculatePositionWeightedOverall({ position: player.position, attributes }),
      role: adjustment.roleOverrides?.[player.id] ?? player.role,
    }
    return [player.id, updatedPlayer]
  }))
  return { ...club, roster }
}

function withAdjustedClubs(season: SeasonState, adjustments: Record<string, TeamExperimentAdjustment>): SeasonState {
  return {
    ...season,
    clubs: Object.fromEntries(Object.values(season.clubs).map((club) => [club.id, adjustedClub(club, adjustments[club.id])])),
  }
}

function summarizeOutcomes(outcomes: Array<{ goalsFor: number; goalsAgainst: number; outcome: 'win' | 'draw' | 'loss' }>): OutcomeSummary {
  const wins = outcomes.filter((entry) => entry.outcome === 'win').length
  const draws = outcomes.filter((entry) => entry.outcome === 'draw').length
  const losses = outcomes.filter((entry) => entry.outcome === 'loss').length
  const iterations = outcomes.length
  const goalsFor = outcomes.reduce((sum, entry) => sum + entry.goalsFor, 0)
  const goalsAgainst = outcomes.reduce((sum, entry) => sum + entry.goalsAgainst, 0)
  return {
    wins,
    draws,
    losses,
    winRate: round(wins / iterations),
    drawRate: round(draws / iterations),
    lossRate: round(losses / iterations),
    averageGoalsFor: round(goalsFor / iterations),
    averageGoalsAgainst: round(goalsAgainst / iterations),
    averageGoalDifference: round((goalsFor - goalsAgainst) / iterations),
  }
}

function resultOutcome(homeGoals: number, awayGoals: number): 'win' | 'draw' | 'loss' {
  return homeGoals > awayGoals ? 'win' : homeGoals === awayGoals ? 'draw' : 'loss'
}

function collectSynergyStages(club: SeasonClub, counts: MatchExperimentReport['synergyStagesByRecipe']) {
  const starters = club.squad.lineup.map((slot) => club.roster[slot.playerId])
  for (const progress of evaluateSynergies(starters)) {
    counts[progress.recipe.id] ??= { Dormant: 0, Emerging: 0, Activated: 0 }
    counts[progress.recipe.id][progress.stage] += 1
  }
}

function requirePositiveIterations(iterations: number) {
  if (!Number.isInteger(iterations) || iterations < 1) throw new RangeError('Experiment iterations must be a positive integer.')
}

/** Run paired, deterministic matches using the initial Phase 2 campaign clubs. */
export function runMatchExperiment(options: MatchExperimentOptions): MatchExperimentReport {
  requirePositiveIterations(options.iterations)
  const seed = options.seed
  const matchConfig = options.matchConfig ?? MATCH_CONFIG
  const template = createInitialCampaign(deriveSeed(seed, 'match-template'))
  const homeClub = adjustedClub(template.clubs[PLAYER_CLUB_ID], options.homeAdjustment)
  const awayClub = adjustedClub(template.clubs[RIVAL_CLUB_ID], options.awayAdjustment)
  const fixture: Fixture = {
    id: 'headless-match-experiment',
    matchday: 1,
    homeClubId: homeClub.id,
    awayClubId: awayClub.id,
    isPromotionPlayoff: false,
  }
  const outcomes: Array<{ goalsFor: number; goalsAgainst: number; outcome: 'win' | 'draw' | 'loss' }> = []
  const factorTotals = Object.fromEntries(MATCH_FACTOR_KINDS.map((kind) => [kind, 0])) as Record<MatchFactorKind, number>
  const stageCounts: MatchExperimentReport['synergyStagesByRecipe'] = {}
  let attackTotal = 0
  let defenceTotal = 0

  for (let iteration = 0; iteration < options.iterations; iteration += 1) {
    const matchSeed = deriveSeed(seed, `match:${iteration}`)
    const result = simulateFixture(fixture, homeClub, awayClub, matchSeed, createSeededRandom(matchSeed), matchConfig)
    outcomes.push({ goalsFor: result.homeGoals, goalsAgainst: result.awayGoals, outcome: resultOutcome(result.homeGoals, result.awayGoals) })
    attackTotal += result.homeBreakdown.attackStrength
    defenceTotal += result.homeBreakdown.defenceStrength
    for (const factor of result.homeBreakdown.factors) factorTotals[factor.kind] += factor.value
    collectSynergyStages(homeClub, stageCounts)
  }

  return {
    kind: 'match-experiment',
    seed,
    iterations: options.iterations,
    configuration: {
      homeClubId: homeClub.id,
      awayClubId: awayClub.id,
      homeAdjustment: options.homeAdjustment ?? {},
      awayAdjustment: options.awayAdjustment ?? {},
      matchConfig,
    },
    outcome: summarizeOutcomes(outcomes),
    averageStrength: { attack: round(attackTotal / options.iterations), defence: round(defenceTotal / options.iterations) },
    averageFactors: Object.fromEntries(MATCH_FACTOR_KINDS.map((kind) => [kind, round(factorTotals[kind] / options.iterations)])) as Record<MatchFactorKind, number>,
    synergyStagesByRecipe: stageCounts,
  }
}

function matchdayPlayerOutcome(game: CampaignGame | undefined): 'win' | 'draw' | 'loss' {
  if (!game) throw new RangeError('Simulation harness could not find the player fixture.')
  const isHome = game.fixture.homeClubId === PLAYER_CLUB_ID
  const goalsFor = isHome ? game.result.homeGoals : game.result.awayGoals
  const goalsAgainst = isHome ? game.result.awayGoals : game.result.homeGoals
  return resultOutcome(goalsFor, goalsAgainst)
}

/** Run complete seeded Division 10 seasons and summarize table and promotion outcomes. */
export function runSeasonExperiment(options: SeasonExperimentOptions): SeasonExperimentReport {
  requirePositiveIterations(options.iterations)
  const divisionConfig = options.divisionConfig ?? DIVISION_10_CONFIG
  const marketConfig = options.marketConfig ?? MARKET_CONFIG
  const matchConfig = options.matchConfig ?? MATCH_CONFIG
  if (divisionConfig.clubsPerDivision !== 4 || divisionConfig.matchdays !== 3) {
    throw new RangeError('The Division 10 harness requires the established four-club, three-matchday structure.')
  }
  const matchOutcomes: Array<{ goalsFor: number; goalsAgainst: number; outcome: 'win' | 'draw' | 'loss' }> = []
  const finalPositionCounts: Record<string, number> = {}
  let promotedSeasons = 0
  let directPromotions = 0
  let playoffPromotions = 0
  let finalPointTotal = 0

  for (let iteration = 0; iteration < options.iterations; iteration += 1) {
    const seasonSeed = deriveSeed(options.seed, `season:${iteration}`)
    let season = createInitialCampaign(seasonSeed, marketConfig)
    season = withAdjustedClubs(season, { [PLAYER_CLUB_ID]: options.playerAdjustment ?? {} })
    season = closeMarketAndAdvance(season)

    for (let matchday = 1; matchday <= divisionConfig.matchdays; matchday += 1) {
      const step = simulateSeasonMatchday(season, divisionConfig, matchConfig, marketConfig)
      if (!step.ok) throw new RangeError(`Could not simulate Matchday ${matchday} for seed ${seasonSeed}.`)
      season = step.season
      const game = step.report.playerGame
      if (!game) throw new RangeError(`No player fixture found for Matchday ${matchday}.`)
      const isHome = game.fixture.homeClubId === PLAYER_CLUB_ID
      const goalsFor = isHome ? game.result.homeGoals : game.result.awayGoals
      const goalsAgainst = isHome ? game.result.awayGoals : game.result.homeGoals
      matchOutcomes.push({ goalsFor, goalsAgainst, outcome: matchdayPlayerOutcome(game) })
      if (season.phase === 'midseason-market') season = closeMarketAndAdvance(season)
    }

    let playoffRounds = 0
    while (season.phase === 'promotion-playoff') {
      playoffRounds += 1
      if (playoffRounds > divisionConfig.clubsPerDivision) throw new RangeError(`Promotion playoff did not complete for seed ${seasonSeed}.`)
      const step = simulatePromotionRound(season, divisionConfig, matchConfig)
      if (!step.ok) throw new RangeError(`Could not simulate promotion playoff for seed ${seasonSeed}.`)
      season = step.season
    }

    const playerPosition = season.standings?.findIndex((row) => row.clubId === PLAYER_CLUB_ID)
    if (playerPosition === undefined || playerPosition < 0) throw new RangeError(`Season ${seasonSeed} did not produce player standings.`)
    const position = playerPosition + 1
    finalPositionCounts[String(position)] = (finalPositionCounts[String(position)] ?? 0) + 1
    const playerPoints = season.standings![playerPosition].points
    finalPointTotal += playerPoints
    if (season.promotionWinnerClubId === PLAYER_CLUB_ID) {
      promotedSeasons += 1
      if (season.promotionCandidateIds?.length === 1) directPromotions += 1
      else playoffPromotions += 1
    }
  }

  const summary = summarizeOutcomes(matchOutcomes)
  return {
    kind: 'season-experiment',
    seed: options.seed,
    iterations: options.iterations,
    configuration: {
      playerClubId: PLAYER_CLUB_ID,
      playerAdjustment: options.playerAdjustment ?? {},
      divisionConfig,
      marketConfig,
      matchConfig,
    },
    matchOutcomes: {
      wins: summary.wins,
      draws: summary.draws,
      losses: summary.losses,
      winRate: summary.winRate,
      drawRate: summary.drawRate,
      lossRate: summary.lossRate,
    },
    promotion: {
      promotedSeasons,
      promotionRate: round(promotedSeasons / options.iterations),
      directPromotions,
      playoffPromotions,
      averageFinalPoints: round(finalPointTotal / options.iterations),
      finalPositionCounts,
    },
  }
}

/** Stable JSON for saving and comparing experiment summaries. */
export function serializeSimulationReport(report: MatchExperimentReport | SeasonExperimentReport): string {
  return `${JSON.stringify(report, null, 2)}\n`
}
