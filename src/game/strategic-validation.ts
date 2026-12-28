import type { LineupSlot, Player } from '../types/game'
import { MARKET_POOL, STARTING_LINEUP } from '../data/players'
import {
  type CampaignGame,
  buySeasonMarketPlayer,
  closeMarketAndAdvance,
  createInitialCampaign,
  simulatePromotionRound,
  simulateSeasonMatchday,
} from './campaign'
import { DIVISION_10_CONFIG, MATCH_CONFIG } from './config'
import type { DivisionConfig, Fixture, FormationDefinition, FormationSlotDefinition, MatchChannel, MatchFactorKind, MatchSimulationConfig, SeasonClub, SeasonState } from './domain'
import { MATCH_CHANNELS } from './domain'
import { FIVE_THREE_TWO, FORMATIONS } from './formations'
import { simulateFixture } from './match'
import { createSeededRandom, deriveSeed } from './random'
import { calculatePositionWeightedOverall } from './player-rating'
import { evaluateSynergies, SYNERGY_RECIPES } from './synergies'

type Outcome = 'win' | 'draw' | 'loss'
type OutcomeSamples = Outcome[]
type ConfidenceInterval = [number, number]

const PLAYER_CLUB_ID = 'lower-league-fc'
const RIVAL_CLUB_ID = 'harbor-town'
const Z_95 = 1.96
const EXPERIMENTAL_433_ID = 'experiment-4-3-3'
const EXPERIMENTAL_4231_ID = 'experiment-4-2-3-1'

export const EXPERIMENTAL_FORMATIONS: Record<string, FormationDefinition> = {
  [EXPERIMENTAL_433_ID]: {
    id: EXPERIMENTAL_433_ID,
    name: '4-3-3',
    slots: [
      { id: 'gk', label: 'GK', role: 'goalkeeper', naturalPositions: ['GK'] },
      { id: 'lb', label: 'LB', role: 'wingback', naturalPositions: ['LB', 'LM', 'LW'] },
      { id: 'lcb', label: 'LCB', role: 'centre-back', naturalPositions: ['CB'] },
      { id: 'rcb', label: 'RCB', role: 'centre-back', naturalPositions: ['CB'] },
      { id: 'rb', label: 'RB', role: 'wingback', naturalPositions: ['RB', 'RM', 'RW'] },
      { id: 'cdm', label: 'DM', role: 'defensive-midfield', naturalPositions: ['CDM', 'CM'] },
      { id: 'lcm', label: 'LCM', role: 'central-midfield', naturalPositions: ['CM', 'CDM', 'CAM'] },
      { id: 'rcm', label: 'RCM', role: 'central-midfield', naturalPositions: ['CM', 'CDM', 'CAM'] },
      { id: 'lw', label: 'LW', role: 'striker', naturalPositions: ['LW', 'LM', 'ST'] },
      { id: 'rw', label: 'RW', role: 'striker', naturalPositions: ['RW', 'RM', 'ST'] },
      { id: 'st', label: 'ST', role: 'striker', naturalPositions: ['ST', 'LW', 'RW'] },
    ],
  },
  [EXPERIMENTAL_4231_ID]: {
    id: EXPERIMENTAL_4231_ID,
    name: '4-2-3-1',
    slots: [
      { id: 'gk', label: 'GK', role: 'goalkeeper', naturalPositions: ['GK'] },
      { id: 'lb', label: 'LB', role: 'wingback', naturalPositions: ['LB', 'LM', 'LW'] },
      { id: 'lcb', label: 'LCB', role: 'centre-back', naturalPositions: ['CB'] },
      { id: 'rcb', label: 'RCB', role: 'centre-back', naturalPositions: ['CB'] },
      { id: 'rb', label: 'RB', role: 'wingback', naturalPositions: ['RB', 'RM', 'RW'] },
      { id: 'ldm', label: 'LDM', role: 'defensive-midfield', naturalPositions: ['CDM', 'CM'] },
      { id: 'rdm', label: 'RDM', role: 'defensive-midfield', naturalPositions: ['CDM', 'CM'] },
      { id: 'lam', label: 'LAM', role: 'wingback', naturalPositions: ['LM', 'LW'] },
      { id: 'cam', label: 'CAM', role: 'attacking-midfield', naturalPositions: ['CAM', 'CM'] },
      { id: 'ram', label: 'RAM', role: 'wingback', naturalPositions: ['RM', 'RW'] },
      { id: 'st', label: 'ST', role: 'striker', naturalPositions: ['ST', 'LW', 'RW'] },
    ],
  },
}

const EXPERIMENT_FORMATIONS = { ...FORMATIONS, ...EXPERIMENTAL_FORMATIONS }
const FORMATION_LINEUPS: Record<string, string[]> = {
  '5-3-2': STARTING_LINEUP.map((slot) => slot.playerId),
  [EXPERIMENTAL_433_ID]: [
    'ivo-markovic', 'nico-silva', 'amir-rahal', 'luca-vale', 'mateo-reyes',
    'oskar-venn', 'ravi-dyer', 'milo-arendt', 'selma-rios', 'emil-novak', 'idris-kone',
  ],
  [EXPERIMENTAL_4231_ID]: [
    'ivo-markovic', 'nico-silva', 'amir-rahal', 'luca-vale', 'mateo-reyes',
    'oskar-venn', 'ravi-dyer', 'selma-rios', 'milo-arendt', 'omar-kin', 'idris-kone',
  ],
}

const PHILOSOPHY_SITUATIONS = {
  Counterattack: 'attack immediately after regaining possession, before the opponent resets',
  Possession: 'retain the ball and create a structured chance against a settled defence',
  Gegenpress: 'press immediately after losing possession to regain the ball high up the pitch',
} as const

export interface MatchOutcomeReport {
  wins: number
  draws: number
  losses: number
  winRate: number
  drawRate: number
  lossRate: number
  winRate95: ConfidenceInterval
  drawRate95: ConfidenceInterval
  lossRate95: ConfidenceInterval
  averageGoalsFor: number
  averageGoalsAgainst: number
  averageGoalDifference: number
}

interface MatchBatch {
  outcomes: OutcomeSamples
  report: MatchOutcomeReport
  meanAttack: number
  meanDefence: number
  meanFactors: Record<MatchFactorKind, number>
  channelShare: Record<MatchChannel, number>
  channelGoalShare: Record<MatchChannel, number>
  leadChannel: MatchChannel
}

export interface FormationScenarioResult {
  formation: string
  formationId: string
  meanStartingOverall: number
  naturalFits: number
  secondaryFits: number
  outOfPosition: number
  outcomes: MatchOutcomeReport
  meanAttack: number
  meanDefence: number
  meanAttributesFactor: number
  meanPositionFitFactor: number
  /** Chance distribution the shape produces — whether formations differ tactically. */
  channelShare: Record<MatchChannel, number>
  leadChannel: MatchChannel
  pairedWinRateDifferenceVs532: number
  pairedWinRateDifferenceVs53295: ConfidenceInterval
}

export interface PhilosophyScenarioResult {
  philosophy: keyof typeof PHILOSOPHY_SITUATIONS
  /** The situation this philosophy models. Phase 2.3 made the engine read it. */
  modelledSituation: string
  outcomes: MatchOutcomeReport
  /** Phase 2.2 recorded this as true for every philosophy. It must now be false. */
  identicalMatchByMatchToCounterattack: boolean
  channelShare: Record<MatchChannel, number>
  leadChannel: MatchChannel
  /** Channels this philosophy defends harder, read from configuration. */
  resistanceChannels: MatchChannel[]
}

export interface SynergyRecipeScenarioResult {
  recipeId: string
  recipeName: string
  completedTargetRecipeActivated: boolean
  overlappingEmergingRecipes: number
  targetRecipeAttackBonus: number
  targetRecipeDefenceBonus: number
  incompleteMeanSynergyFactor: number
  completedMeanSynergyFactor: number
  completedAttackStrengthDelta: number
  completedDefenceStrengthDelta: number
  completedWinRate: number
  completedWinRate95: ConfidenceInterval
  pairedWinRateDifferenceVsDormant: number
  pairedWinRateDifferenceVsDormant95: ConfidenceInterval
  /** Chance distribution when the recipe is complete — its tactical signature. */
  completedChannelShare: Record<MatchChannel, number>
  dormantChannelShare: Record<MatchChannel, number>
  /** The channel the completed recipe pushes the most chances through. */
  completedLeadChannel: MatchChannel
  /** Largest shift in chance share the recipe causes, against dormant. */
  largestChannelShift: number
}

export type RecruitmentPolicy = 'no-purchases' | 'highest-overall' | 'positional-improvement' | 'synergy-completion' | 'youth-investment'

export interface RecruitmentPolicyResult {
  policy: RecruitmentPolicy
  promotionRate: number
  promotionRate95: ConfidenceInterval
  promotionDifferenceVsNoPurchases: number
  promotionDifferenceVsNoPurchases95: ConfidenceInterval
  promotions: number
  leagueOutcomes: MatchOutcomeReport
  meanStartingOverall: number
  meanStartingOverall95: ConfidenceInterval
  meanFullRosterOverall: number
  meanFullRosterOverall95: ConfidenceInterval
  meanFinalFunds: number
  meanFinalFunds95: ConfidenceInterval
  meanPurchaseCount: number
  meanPurchaseCount95: ConfidenceInterval
  meanPurchaseSpend: number
  meanPurchaseSpend95: ConfidenceInterval
  meanUniqueStartingRoles: number
  meanUniqueStartingPositions: number
  meanActivatedSynergies: number
  meanNaturalPositionFits: number
  distinctFinalLineups: number
}

export interface StrategicValidationReport {
  seed: string
  matchIterationsPerScenario: number
  seasonIterationsPerPolicy: number
  methodology: {
    pairedSeeds: true
    confidence: '95%; Wilson intervals for rates and paired normal intervals for within-seed differences'
    applicationGameplayChanged: true
    formationImplementation: 'experiment-only slot definitions using existing match engine and weights',
    phase: '2.3 — channel-based match engine; synergy ease is now configured for all three shapes, removing the Phase 2.2 formation confound'
  }
  formations: FormationScenarioResult[]
  managerPhilosophies: PhilosophyScenarioResult[]
  synergies: SynergyRecipeScenarioResult[]
  recruitmentPolicies: RecruitmentPolicyResult[]
}

interface MatchBatchOptions {
  seed: string
  iterations: number
  home: SeasonClub
  away: SeasonClub
  formations: Record<string, FormationDefinition>
  config: MatchSimulationConfig
}

interface Decision {
  playerId: string
  slotId?: string
}

interface RecruitmentSeasonResult {
  outcomes: OutcomeSamples
  goalsFor: number[]
  goalsAgainst: number[]
  promoted: boolean
  meanStartingOverall: number
  meanFullRosterOverall: number
  finalFunds: number
  purchaseCount: number
  purchaseSpend: number
  uniqueRoles: number
  uniquePositions: number
  activatedSynergies: number
  naturalFits: number
  lineupFingerprint: string
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function round(value: number, places = 4) {
  const scale = 10 ** places
  return Math.round(value * scale) / scale
}

function wilsonInterval(successes: number, trials: number): ConfidenceInterval {
  if (trials === 0) return [0, 0]
  const proportion = successes / trials
  const zSquared = Z_95 ** 2
  const denominator = 1 + zSquared / trials
  const center = (proportion + zSquared / (2 * trials)) / denominator
  const margin = Z_95 * Math.sqrt((proportion * (1 - proportion) / trials) + (zSquared / (4 * trials ** 2))) / denominator
  return [round(clamp(center - margin, 0, 1)), round(clamp(center + margin, 0, 1))]
}

function meanAnd95(values: number[]): { mean: number; interval: ConfidenceInterval } {
  if (values.length === 0) return { mean: 0, interval: [0, 0] }
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  const variance = values.length > 1
    ? values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1)
    : 0
  const margin = Z_95 * Math.sqrt(variance / values.length)
  return { mean: round(mean), interval: [round(mean - margin), round(mean + margin)] }
}

function pairedDifference95(left: number[], right: number[]): { mean: number; interval: ConfidenceInterval } {
  const difference = left.map((value, index) => value - (right[index] ?? 0))
  return meanAnd95(difference)
}

function outcome(homeGoals: number, awayGoals: number): Outcome {
  return homeGoals > awayGoals ? 'win' : homeGoals === awayGoals ? 'draw' : 'loss'
}

function summarizeOutcomes(outcomes: OutcomeSamples, goalsFor: number[], goalsAgainst: number[]): MatchOutcomeReport {
  const wins = outcomes.filter((entry) => entry === 'win').length
  const draws = outcomes.filter((entry) => entry === 'draw').length
  const losses = outcomes.filter((entry) => entry === 'loss').length
  const count = outcomes.length
  const goalsForTotal = goalsFor.reduce((sum, value) => sum + value, 0)
  const goalsAgainstTotal = goalsAgainst.reduce((sum, value) => sum + value, 0)
  return {
    wins,
    draws,
    losses,
    winRate: round(wins / count),
    drawRate: round(draws / count),
    lossRate: round(losses / count),
    winRate95: wilsonInterval(wins, count),
    drawRate95: wilsonInterval(draws, count),
    lossRate95: wilsonInterval(losses, count),
    averageGoalsFor: round(goalsForTotal / count),
    averageGoalsAgainst: round(goalsAgainstTotal / count),
    averageGoalDifference: round((goalsForTotal - goalsAgainstTotal) / count),
  }
}

function runMatchBatch(options: MatchBatchOptions): MatchBatch {
  if (!Number.isInteger(options.iterations) || options.iterations < 1) throw new RangeError('Experiment iterations must be a positive integer.')
  const fixture: Fixture = {
    id: 'strategic-validation-fixture',
    matchday: 1,
    homeClubId: options.home.id,
    awayClubId: options.away.id,
    isPromotionPlayoff: false,
  }
  const outcomes: OutcomeSamples = []
  const goalsFor: number[] = []
  const goalsAgainst: number[] = []
  const factorTotals: Record<MatchFactorKind, number> = {
    attributes: 0, 'position-fit': 0, roles: 0, traits: 0, synergy: 0, manager: 0, randomness: 0, channels: 0,
  }
  let attackTotal = 0
  let defenceTotal = 0
  const channelChances: Record<MatchChannel, number> = { transition: 0, 'build-up': 0, wide: 0, central: 0, direct: 0 }
  const channelGoals: Record<MatchChannel, number> = { transition: 0, 'build-up': 0, wide: 0, central: 0, direct: 0 }

  for (let iteration = 0; iteration < options.iterations; iteration += 1) {
    const seed = deriveSeed(options.seed, `match:${iteration}`)
    const result = simulateFixture(fixture, options.home, options.away, seed, createSeededRandom(seed), options.config, options.formations)
    outcomes.push(outcome(result.homeGoals, result.awayGoals))
    goalsFor.push(result.homeGoals)
    goalsAgainst.push(result.awayGoals)
    attackTotal += result.homeBreakdown.attackStrength
    defenceTotal += result.homeBreakdown.defenceStrength
    for (const factor of result.homeBreakdown.factors) factorTotals[factor.kind] += factor.value
    for (const entry of result.homeBreakdown.channels) {
      channelChances[entry.channel] += entry.chances
      channelGoals[entry.channel] += entry.goals
    }
  }

  const totalChances = MATCH_CHANNELS.reduce((sum, channel) => sum + channelChances[channel], 0) || 1

  return {
    outcomes,
    report: summarizeOutcomes(outcomes, goalsFor, goalsAgainst),
    meanAttack: round(attackTotal / options.iterations),
    meanDefence: round(defenceTotal / options.iterations),
    meanFactors: Object.fromEntries(Object.entries(factorTotals).map(([kind, value]) => [kind, round(value / options.iterations)])) as Record<MatchFactorKind, number>,
    channelShare: Object.fromEntries(MATCH_CHANNELS.map((channel) => [channel, round(channelChances[channel] / totalChances)])) as Record<MatchChannel, number>,
    channelGoalShare: Object.fromEntries(MATCH_CHANNELS.map((channel) => [channel, round(channelGoals[channel] / (MATCH_CHANNELS.reduce((sum, key) => sum + channelGoals[key], 0) || 1))])) as Record<MatchChannel, number>,
    leadChannel: [...MATCH_CHANNELS].sort((left, right) => channelChances[right] - channelChances[left])[0],
  }
}

function makeFormationClub(base: SeasonClub, formation: FormationDefinition): SeasonClub {
  const roster = { ...base.roster, ...Object.fromEntries(MARKET_POOL.map((player) => [player.id, player])) }
  const playerIds = FORMATION_LINEUPS[formation.id]
  if (!playerIds || playerIds.length !== formation.slots.length) throw new RangeError(`No comparable lineup configured for ${formation.name}.`)
  const lineup: LineupSlot[] = formation.slots.map((slot, index) => {
    const player = roster[playerIds[index]]
    if (!player) throw new RangeError(`Missing experiment player ${playerIds[index]}.`)
    return { id: slot.id, position: player.position, playerId: player.id }
  })
  return {
    ...base,
    manager: { ...base.manager, preferredFormationId: formation.id },
    roster,
    squad: {
      formationId: formation.id,
      lineup,
      benchPlayerIds: Object.keys(roster).filter((playerId) => !playerIds.includes(playerId)),
    },
  }
}

function formationFitCounts(club: SeasonClub, formation: FormationDefinition) {
  let naturalFits = 0
  let secondaryFits = 0
  let outOfPosition = 0
  for (const lineupSlot of club.squad.lineup) {
    const slot = formation.slots.find((entry) => entry.id === lineupSlot.id)!
    const player = club.roster[lineupSlot.playerId]
    if (slot.naturalPositions.includes(player.position)) naturalFits += 1
    else if (player.secondaryPosition && slot.naturalPositions.includes(player.secondaryPosition)) secondaryFits += 1
    else outOfPosition += 1
  }
  return { naturalFits, secondaryFits, outOfPosition }
}

function meanStartingOverall(club: SeasonClub) {
  const players = club.squad.lineup.map((slot) => club.roster[slot.playerId])
  return round(players.reduce((sum, player) => sum + calculatePositionWeightedOverall(player), 0) / players.length)
}

const FORMATION_ONLY_CONFIG: MatchSimulationConfig = {
  ...MATCH_CONFIG,
  roleAdjustmentByRole: {},
  traitAdjustmentByName: {},
  synergyStrengthByStage: { Emerging: 0, Activated: 0 },
  managerSpecialtyMultiplier: 0,
  preferredFormationBonus: 0,
  formationSynergyEaseByFormationId: {},
}

export function runFormationExperiment(seed: string, iterations: number): FormationScenarioResult[] {
  const template = createInitialCampaign(deriveSeed(seed, 'formation-template'))
  const homeTemplate = template.clubs[PLAYER_CLUB_ID]
  const away = template.clubs[RIVAL_CLUB_ID]
  const scenarios = [FIVE_THREE_TWO, EXPERIMENTAL_FORMATIONS[EXPERIMENTAL_433_ID], EXPERIMENTAL_FORMATIONS[EXPERIMENTAL_4231_ID]]
  const batches = scenarios.map((formation) => {
    const home = makeFormationClub(homeTemplate, formation)
    const batch = runMatchBatch({ seed, iterations, home, away, formations: EXPERIMENT_FORMATIONS, config: FORMATION_ONLY_CONFIG })
    return { formation, home, batch, fits: formationFitCounts(home, formation) }
  })
  const baseline = batches[0].batch.outcomes

  return batches.map(({ formation, home, batch, fits }, index) => {
    const pairedDelta = pairedDifference95(
      batch.outcomes.map((entry) => entry === 'win' ? 1 : 0),
      baseline.map((entry) => entry === 'win' ? 1 : 0),
    )
    return {
      formation: formation.name,
      formationId: formation.id,
      meanStartingOverall: meanStartingOverall(home),
      ...fits,
      outcomes: batch.report,
      meanAttack: batch.meanAttack,
      meanDefence: batch.meanDefence,
      meanAttributesFactor: batch.meanFactors.attributes,
      meanPositionFitFactor: batch.meanFactors['position-fit'],
      channelShare: batch.channelShare,
      leadChannel: batch.leadChannel,
      pairedWinRateDifferenceVs532: index === 0 ? 0 : pairedDelta.mean,
      pairedWinRateDifferenceVs53295: index === 0 ? [0, 0] : pairedDelta.interval,
    }
  })
}

export function runPhilosophyExperiment(seed: string, iterations: number): PhilosophyScenarioResult[] {
  const template = createInitialCampaign(deriveSeed(seed, 'philosophy-template'))
  const baseHome = template.clubs[PLAYER_CLUB_ID]
  const away = template.clubs[RIVAL_CLUB_ID]
  const philosophies: (keyof typeof PHILOSOPHY_SITUATIONS)[] = ['Counterattack', 'Possession', 'Gegenpress']
  const batches = philosophies.map((philosophy) => {
    const home = { ...baseHome, manager: { ...baseHome.manager, philosophy } }
    return runMatchBatch({ seed: deriveSeed(seed, 'philosophy-paired-matches'), iterations, home, away, formations: FORMATIONS, config: MATCH_CONFIG })
  })
  return philosophies.map((philosophy, index) => ({
    philosophy,
    modelledSituation: PHILOSOPHY_SITUATIONS[philosophy],
    outcomes: batches[index].report,
    identicalMatchByMatchToCounterattack: batches[index].outcomes.every((entry, matchIndex) => entry === batches[0].outcomes[matchIndex]),
    channelShare: batches[index].channelShare,
    leadChannel: batches[index].leadChannel,
    resistanceChannels: MATCH_CHANNELS.filter((channel) => (MATCH_CONFIG.philosophyChannelBias[philosophy]?.resistance[channel] ?? 0) > 0),
  }))
}

function roleSetupForRecipe(base: SeasonClub, recipeId: string, complete: boolean): SeasonClub {
  const recipe = SYNERGY_RECIPES.find((entry) => entry.id === recipeId)
  if (!recipe) throw new RangeError(`Unknown synergy recipe ${recipeId}.`)
  const roster = { ...base.roster }
  for (const player of Object.values(roster)) roster[player.id] = { ...player, role: 'Defensive Stalwart' }
  const rolesToAssign = complete ? recipe.requiredRoles : recipe.requiredRoles.slice(0, 1)
  rolesToAssign.forEach((role, index) => {
    const playerId = base.squad.lineup[index].playerId
    roster[playerId] = { ...roster[playerId], role }
  })
  return { ...base, roster }
}

const SYNERGY_ONLY_CONFIG: MatchSimulationConfig = {
  ...MATCH_CONFIG,
  roleAdjustmentByRole: {},
  traitAdjustmentByName: {},
  managerSpecialtyMultiplier: 0,
  preferredFormationBonus: 0,
  formationSynergyEaseByFormationId: {},
}

export function runSynergyRecipeExperiment(seed: string, iterations: number): SynergyRecipeScenarioResult[] {
  const template = createInitialCampaign(deriveSeed(seed, 'synergy-template'))
  const base = template.clubs[PLAYER_CLUB_ID]
  const away = template.clubs[RIVAL_CLUB_ID]
  const dormantRoster = { ...base.roster }
  for (const player of Object.values(dormantRoster)) dormantRoster[player.id] = { ...player, role: 'Defensive Stalwart' }
  const dormant = { ...base, roster: dormantRoster }
  const dormantBatch = runMatchBatch({ seed: deriveSeed(seed, 'synergy-paired-matches'), iterations, home: dormant, away, formations: FORMATIONS, config: SYNERGY_ONLY_CONFIG })

  return SYNERGY_RECIPES.map((recipe) => {
    const incompleteClub = roleSetupForRecipe(base, recipe.id, false)
    const completedClub = roleSetupForRecipe(base, recipe.id, true)
    const matchSeed = deriveSeed(seed, 'synergy-paired-matches')
    const incompleteBatch = runMatchBatch({ seed: matchSeed, iterations, home: incompleteClub, away, formations: FORMATIONS, config: SYNERGY_ONLY_CONFIG })
    const completedBatch = runMatchBatch({ seed: matchSeed, iterations, home: completedClub, away, formations: FORMATIONS, config: SYNERGY_ONLY_CONFIG })
    const difference = pairedDifference95(
      completedBatch.outcomes.map((entry) => entry === 'win' ? 1 : 0),
      dormantBatch.outcomes.map((entry) => entry === 'win' ? 1 : 0),
    )
    const completedProgress = evaluateSynergies(completedClub.squad.lineup.map((slot) => completedClub.roster[slot.playerId]))
    const targetProgress = completedProgress.find((entry) => entry.recipe.id === recipe.id)
    return {
      recipeId: recipe.id,
      recipeName: recipe.name,
      completedTargetRecipeActivated: targetProgress?.stage === 'Activated',
      overlappingEmergingRecipes: completedProgress.filter((entry) => entry.recipe.id !== recipe.id && entry.stage === 'Emerging').length,
      targetRecipeAttackBonus: MATCH_CONFIG.synergyStrengthByStage.Activated,
      targetRecipeDefenceBonus: round(MATCH_CONFIG.synergyStrengthByStage.Activated * 0.75),
      incompleteMeanSynergyFactor: incompleteBatch.meanFactors.synergy,
      completedMeanSynergyFactor: completedBatch.meanFactors.synergy,
      completedAttackStrengthDelta: round(completedBatch.meanAttack - dormantBatch.meanAttack),
      completedDefenceStrengthDelta: round(completedBatch.meanDefence - dormantBatch.meanDefence),
      completedWinRate: completedBatch.report.winRate,
      completedWinRate95: completedBatch.report.winRate95,
      pairedWinRateDifferenceVsDormant: difference.mean,
      pairedWinRateDifferenceVsDormant95: difference.interval,
      completedChannelShare: completedBatch.channelShare,
      dormantChannelShare: dormantBatch.channelShare,
      completedLeadChannel: completedBatch.leadChannel,
      largestChannelShift: round(Math.max(...MATCH_CHANNELS.map((channel) => Math.abs(completedBatch.channelShare[channel] - dormantBatch.channelShare[channel])))),
    }
  })
}

function fitKind(player: Player, slot: FormationSlotDefinition): 'natural' | 'secondary' | null {
  if (slot.naturalPositions.includes(player.position)) return 'natural'
  if (player.secondaryPosition && slot.naturalPositions.includes(player.secondaryPosition)) return 'secondary'
  return null
}

function weightedAttribute(player: Player, profile: MatchSimulationConfig['weightsBySlotRole'][keyof MatchSimulationConfig['weightsBySlotRole']]['attack']) {
  const keys = ['pace', 'passing', 'defending', 'shooting', 'physical', 'vision'] as const
  const total = keys.reduce((sum, key) => sum + profile[key], 0)
  return keys.reduce((sum, key) => sum + player.attributes[key] * profile[key], 0) / total
}

function slotValue(player: Player, slot: FormationSlotDefinition, fit: 'natural' | 'secondary' | 'out-of-position') {
  const weight = MATCH_CONFIG.weightsBySlotRole[slot.role]
  const profileMean = (weightedAttribute(player, weight.attack) + weightedAttribute(player, weight.defence)) / 2
  const fitAdjustment = MATCH_CONFIG.positionFitAdjustment[fit]
  return profileMean + (fitAdjustment.attack + fitAdjustment.defence) / 2
}

function synergyScore(club: SeasonClub) {
  return evaluateSynergies(club.squad.lineup.map((slot) => club.roster[slot.playerId])).reduce((sum, recipe) => {
    return sum + (recipe.stage === 'Activated' ? 2 : recipe.stage === 'Emerging' ? 1 : 0)
  }, 0)
}

function lineupWithReplacement(club: SeasonClub, slotId: string, player: Player): SeasonClub {
  const outgoingSlot = club.squad.lineup.find((slot) => slot.id === slotId)
  if (!outgoingSlot) throw new RangeError(`Unknown lineup slot ${slotId}.`)
  const outgoingId = outgoingSlot.playerId
  return {
    ...club,
    roster: { ...club.roster, [player.id]: player },
    squad: {
      ...club.squad,
      lineup: club.squad.lineup.map((slot) => slot.id === slotId ? { ...slot, position: player.position, playerId: player.id } : slot),
      benchPlayerIds: [...club.squad.benchPlayerIds.filter((id) => id !== player.id), outgoingId],
    },
  }
}

function affordableOffers(season: SeasonState) {
  const club = season.clubs[PLAYER_CLUB_ID]
  return (season.market?.offers ?? []).filter((offer) => offer.price <= club.funds)
}

function chooseRecruitmentDecision(season: SeasonState, policy: RecruitmentPolicy): Decision | undefined {
  if (policy === 'no-purchases') return undefined
  const club = season.clubs[PLAYER_CLUB_ID]
  const formation = FORMATIONS[club.squad.formationId]
  const offers = affordableOffers(season)
  if (offers.length === 0) return undefined

  if (policy === 'highest-overall') {
    const offer = [...offers].sort((left, right) => right.player.overall - left.player.overall || left.price - right.price)[0]
    const weakestSlot = [...club.squad.lineup].sort((left, right) => club.roster[left.playerId].overall - club.roster[right.playerId].overall)[0]
    return { playerId: offer.player.id, slotId: weakestSlot.id }
  }

  if (policy === 'youth-investment') {
    const offer = [...offers].sort((left, right) => right.player.potential - left.player.potential || left.player.age - right.player.age || right.player.overall - left.player.overall)[0]
    return { playerId: offer.player.id }
  }

  let bestPositional: { decision: Decision; improvement: number } | undefined
  let bestSynergy: { decision: Decision; stageGain: number; attributeGain: number } | undefined
  const baselineSynergy = synergyScore(club)
  for (const offer of offers) {
    for (const lineupSlot of club.squad.lineup) {
      const slot = formation.slots.find((entry) => entry.id === lineupSlot.id)!
      const fit = fitKind(offer.player, slot)
      if (!fit) continue
      const currentPlayer = club.roster[lineupSlot.playerId]
      const currentFit = fitKind(currentPlayer, slot) ?? 'out-of-position'
      const directImprovement = slotValue(offer.player, slot, fit) - slotValue(currentPlayer, slot, currentFit)
      if (policy === 'synergy-completion') {
        const candidateClub = lineupWithReplacement(club, lineupSlot.id, offer.player)
        const progressImprovement = synergyScore(candidateClub) - baselineSynergy
        if (progressImprovement > 0 && (
          !bestSynergy
          || progressImprovement > bestSynergy.stageGain
          || (progressImprovement === bestSynergy.stageGain && directImprovement > bestSynergy.attributeGain)
        )) {
          bestSynergy = {
            decision: { playerId: offer.player.id, slotId: lineupSlot.id },
            stageGain: progressImprovement,
            attributeGain: directImprovement,
          }
        }
      } else if (!bestPositional || directImprovement > bestPositional.improvement) {
        bestPositional = { decision: { playerId: offer.player.id, slotId: lineupSlot.id }, improvement: directImprovement }
      }
    }
  }
  if (policy === 'synergy-completion') return bestSynergy?.decision
  if (!bestPositional || bestPositional.improvement <= 0) return undefined
  return bestPositional.decision
}

function applyRecruitmentPolicy(season: SeasonState, policy: RecruitmentPolicy): { season: SeasonState; spend: number; count: number } {
  const decision = chooseRecruitmentDecision(season, policy)
  if (!decision) return { season, spend: 0, count: 0 }
  const offer = season.market?.offers.find((entry) => entry.player.id === decision.playerId)
  if (!offer) return { season, spend: 0, count: 0 }
  const bought = buySeasonMarketPlayer(season, decision.playerId)
  if (!bought.ok) return { season, spend: 0, count: 0 }
  if (!decision.slotId) return { season: bought.season, spend: offer.price, count: 1 }

  const club = bought.season.clubs[PLAYER_CLUB_ID]
  const updatedClub = lineupWithReplacement(club, decision.slotId, offer.player)
  return {
    season: { ...bought.season, clubs: { ...bought.season.clubs, [PLAYER_CLUB_ID]: updatedClub } },
    spend: offer.price,
    count: 1,
  }
}

function playerGameOutcome(game: CampaignGame): { outcome: Outcome; goalsFor: number; goalsAgainst: number } {
  const isHome = game.fixture.homeClubId === PLAYER_CLUB_ID
  const goalsFor = isHome ? game.result.homeGoals : game.result.awayGoals
  const goalsAgainst = isHome ? game.result.awayGoals : game.result.homeGoals
  return { outcome: outcome(goalsFor, goalsAgainst), goalsFor, goalsAgainst }
}

function runRecruitmentSeason(seed: string, policy: RecruitmentPolicy, divisionConfig: DivisionConfig): RecruitmentSeasonResult {
  let season = createInitialCampaign(seed)
  let purchaseCount = 0
  let purchaseSpend = 0
  const startMarketAction = applyRecruitmentPolicy(season, policy)
  season = closeMarketAndAdvance(startMarketAction.season)
  purchaseCount += startMarketAction.count
  purchaseSpend += startMarketAction.spend

  const outcomes: OutcomeSamples = []
  const goalsFor: number[] = []
  const goalsAgainst: number[] = []
  for (let matchday = 1; matchday <= divisionConfig.matchdays; matchday += 1) {
    const step = simulateSeasonMatchday(season, divisionConfig)
    if (!step.ok || !step.report.playerGame) throw new RangeError(`Could not simulate recruitment policy season ${seed}.`)
    const gameResult = playerGameOutcome(step.report.playerGame)
    outcomes.push(gameResult.outcome)
    goalsFor.push(gameResult.goalsFor)
    goalsAgainst.push(gameResult.goalsAgainst)
    season = step.season
    if (season.phase === 'midseason-market') {
      const midseasonAction = applyRecruitmentPolicy(season, policy)
      season = closeMarketAndAdvance(midseasonAction.season)
      purchaseCount += midseasonAction.count
      purchaseSpend += midseasonAction.spend
    }
  }

  while (season.phase === 'promotion-playoff') {
    const playoff = simulatePromotionRound(season, divisionConfig)
    if (!playoff.ok) throw new RangeError(`Could not resolve promotion playoff for recruitment policy season ${seed}.`)
    season = playoff.season
  }

  const club = season.clubs[PLAYER_CLUB_ID]
  const starters = club.squad.lineup.map((slot) => club.roster[slot.playerId])
  const progress = evaluateSynergies(starters)
  const fitCounts = formationFitCounts(club, FORMATIONS[club.squad.formationId])
  const startingOverall = meanStartingOverall(club)
  return {
    outcomes,
    goalsFor,
    goalsAgainst,
    promoted: season.promotionWinnerClubId === PLAYER_CLUB_ID,
    meanStartingOverall: startingOverall,
    meanFullRosterOverall: round(Object.values(club.roster).reduce((sum, player) => sum + player.overall, 0) / Object.keys(club.roster).length),
    finalFunds: club.funds,
    purchaseCount,
    purchaseSpend,
    uniqueRoles: new Set(starters.map((player) => player.role)).size,
    uniquePositions: new Set(starters.map((player) => player.position)).size,
    activatedSynergies: progress.filter((entry) => entry.stage === 'Activated').length,
    naturalFits: fitCounts.naturalFits,
    lineupFingerprint: club.squad.lineup.map((slot) => slot.playerId).join('|'),
  }
}

const RECRUITMENT_POLICIES: RecruitmentPolicy[] = [
  'no-purchases', 'highest-overall', 'positional-improvement', 'synergy-completion', 'youth-investment',
]

export function runRecruitmentPolicyExperiment(seed: string, iterations: number): RecruitmentPolicyResult[] {
  if (!Number.isInteger(iterations) || iterations < 1) throw new RangeError('Experiment iterations must be a positive integer.')
  const raw = Object.fromEntries(RECRUITMENT_POLICIES.map((policy) => [policy, Array.from({ length: iterations }, (_, index) => {
    return runRecruitmentSeason(deriveSeed(seed, `season:${index}`), policy, DIVISION_10_CONFIG)
  })])) as Record<RecruitmentPolicy, RecruitmentSeasonResult[]>
  const noPurchasePromotion = raw['no-purchases'].map((entry) => entry.promoted ? 1 : 0)
  return RECRUITMENT_POLICIES.map((policy) => {
    const seasons = raw[policy]
    const promotionCount = seasons.filter((entry) => entry.promoted).length
    const allOutcomes = seasons.flatMap((entry) => entry.outcomes)
    const goalsFor = seasons.flatMap((entry) => entry.goalsFor)
    const goalsAgainst = seasons.flatMap((entry) => entry.goalsAgainst)
    const outcomeReport = summarizeOutcomes(allOutcomes, goalsFor, goalsAgainst)
    const startingOverall = meanAnd95(seasons.map((entry) => entry.meanStartingOverall))
    const promotionDifference = pairedDifference95(seasons.map((entry) => entry.promoted ? 1 : 0), noPurchasePromotion)
    const fullRosterOverall = meanAnd95(seasons.map((entry) => entry.meanFullRosterOverall))
    const finalFunds = meanAnd95(seasons.map((entry) => entry.finalFunds))
    const purchaseSpend = meanAnd95(seasons.map((entry) => entry.purchaseSpend))
    const purchaseCount = meanAnd95(seasons.map((entry) => entry.purchaseCount))
    return {
      policy,
      promotionRate: round(promotionCount / iterations),
      promotionRate95: wilsonInterval(promotionCount, iterations),
      promotionDifferenceVsNoPurchases: promotionDifference.mean,
      promotionDifferenceVsNoPurchases95: promotionDifference.interval,
      promotions: promotionCount,
      leagueOutcomes: outcomeReport,
      meanStartingOverall: startingOverall.mean,
      meanStartingOverall95: startingOverall.interval,
      meanFullRosterOverall: fullRosterOverall.mean,
      meanFullRosterOverall95: fullRosterOverall.interval,
      meanFinalFunds: finalFunds.mean,
      meanFinalFunds95: finalFunds.interval,
      meanPurchaseCount: purchaseCount.mean,
      meanPurchaseCount95: purchaseCount.interval,
      meanPurchaseSpend: purchaseSpend.mean,
      meanPurchaseSpend95: purchaseSpend.interval,
      meanUniqueStartingRoles: round(seasons.reduce((sum, entry) => sum + entry.uniqueRoles, 0) / iterations),
      meanUniqueStartingPositions: round(seasons.reduce((sum, entry) => sum + entry.uniquePositions, 0) / iterations),
      meanActivatedSynergies: round(seasons.reduce((sum, entry) => sum + entry.activatedSynergies, 0) / iterations),
      meanNaturalPositionFits: round(seasons.reduce((sum, entry) => sum + entry.naturalFits, 0) / iterations),
      distinctFinalLineups: new Set(seasons.map((entry) => entry.lineupFingerprint)).size,
    }
  })
}

export function runStrategicValidation(seed: string, matchIterations: number, seasonIterations: number): StrategicValidationReport {
  return {
    seed,
    matchIterationsPerScenario: matchIterations,
    seasonIterationsPerPolicy: seasonIterations,
    methodology: {
      pairedSeeds: true,
      confidence: '95%; Wilson intervals for rates and paired normal intervals for within-seed differences',
      applicationGameplayChanged: true,
      formationImplementation: 'experiment-only slot definitions using existing match engine and weights',
    phase: '2.3 — channel-based match engine; synergy ease is now configured for all three shapes, removing the Phase 2.2 formation confound',
    },
    formations: runFormationExperiment(deriveSeed(seed, 'formations'), matchIterations),
    managerPhilosophies: runPhilosophyExperiment(deriveSeed(seed, 'philosophies'), matchIterations),
    synergies: runSynergyRecipeExperiment(deriveSeed(seed, 'synergies'), matchIterations),
    recruitmentPolicies: runRecruitmentPolicyExperiment(deriveSeed(seed, 'recruitment'), seasonIterations),
  }
}
