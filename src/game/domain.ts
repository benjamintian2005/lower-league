import type { LineupSlot, Player, Position } from '../types/game'

export type CampaignSeed = string
export type Matchday = 1 | 2 | 3
export type MarketWindowKind = 'season-start' | 'midseason'
export type SeasonPhase =
  | 'season-start-market'
  | 'matchday-1'
  | 'midseason-market'
  | 'matchday-2'
  | 'matchday-3'
  | 'promotion-playoff'
  | 'season-complete'

export type FormationSlotRole = 'goalkeeper' | 'wingback' | 'centre-back' | 'defensive-midfield' | 'central-midfield' | 'attacking-midfield' | 'striker'

export interface FormationSlotDefinition {
  id: string
  label: string
  role: FormationSlotRole
  naturalPositions: Position[]
}

export interface FormationDefinition {
  id: string
  name: string
  slots: FormationSlotDefinition[]
}

export interface Manager {
  id: string
  name: string
  preferredFormationId: string
  philosophy: string
  specialtySynergyId: string
}

export interface ClubSquad {
  formationId: string
  lineup: LineupSlot[]
  benchPlayerIds: string[]
}

export interface SeasonClub {
  id: string
  name: string
  isPlayerClub: boolean
  funds: number
  manager: Manager
  roster: Record<string, Player>
  squad: ClubSquad
}

export interface Fixture {
  id: string
  matchday: Matchday
  homeClubId: string
  awayClubId: string
  isPromotionPlayoff: boolean
}

/**
 * The football situations a chance can be created through. Phase 2.3 replaced a
 * single undifferentiated chance pool with these channels so that formations,
 * manager philosophies, and synergy recipes have somewhere to express a
 * distinct identity instead of all summing into one attack total.
 */
export const MATCH_CHANNELS = ['transition', 'build-up', 'wide', 'central', 'direct'] as const

export type MatchChannel = (typeof MATCH_CHANNELS)[number]

export type ChannelVector = Record<MatchChannel, number>

export interface ChannelOutcome {
  channel: MatchChannel
  /** Chances allocated to this channel out of the configured per-side budget. */
  chances: number
  goals: number
  /** Participation-weighted attacking rating this team brings to the channel. */
  attackRating: number
  /** Opposing resistance the channel was played against. */
  resistanceFaced: number
  /** Per-chance conversion probability after clamping. */
  conversion: number
}

export type MatchFactorKind = 'attributes' | 'position-fit' | 'roles' | 'traits' | 'synergy' | 'manager' | 'randomness' | 'channels'

export interface MatchFactor {
  kind: MatchFactorKind
  label: string
  value: number
  explanation: string
}

export interface TeamMatchBreakdown {
  clubId: string
  /** Volume-weighted summary of the channel attack ratings. Kept for comparison and display. */
  attackStrength: number
  /** Volume-weighted summary of the channel resistances. */
  defenceStrength: number
  channels: ChannelOutcome[]
  factors: MatchFactor[]
}

export interface MatchResult {
  fixtureId: string
  seed: CampaignSeed
  homeGoals: number
  awayGoals: number
  homeBreakdown: TeamMatchBreakdown
  awayBreakdown: TeamMatchBreakdown
  promotionPlayoff: boolean
  penaltyWinnerClubId?: string
}

export interface AttributeWeights {
  pace: number
  passing: number
  defending: number
  shooting: number
  physical: number
  vision: number
}

export interface MatchSlotWeights {
  attack: AttributeWeights
  defence: AttributeWeights
}

export interface StrengthAdjustment {
  attack: number
  defence: number
}

/** How much a formation slot takes part in each channel, before player quality. */
export type SlotChannelParticipation = Record<FormationSlotRole, Partial<ChannelVector>>

export interface PhilosophyChannelBias {
  /** Shifts how many chances the team creates through each channel. */
  volume: Partial<ChannelVector>
  /** Shifts how well the team resists the opponent's chances in each channel. */
  resistance: Partial<ChannelVector>
}

export interface MatchSimulationConfig {
  weightsBySlotRole: Record<FormationSlotRole, MatchSlotWeights>
  positionFitAdjustment: Record<'natural' | 'secondary' | 'out-of-position', StrengthAdjustment>
  roleAdjustmentByRole: Record<string, StrengthAdjustment>
  traitAdjustmentByName: Record<string, StrengthAdjustment>
  synergyStrengthByStage: Record<'Emerging' | 'Activated', number>
  managerSpecialtyMultiplier: number
  preferredFormationBonus: number
  formationSynergyEaseByFormationId: Record<string, Record<string, number>>
  /** Attribute profile that decides how good a team is at creating through each channel. */
  channelAttackWeights: Record<MatchChannel, AttributeWeights>
  /** Attribute profile that decides how well a team resists each channel. */
  channelDefenceWeights: Record<MatchChannel, AttributeWeights>
  slotChannelParticipation: SlotChannelParticipation
  /** Share of the chance budget each channel starts with, before any bias. */
  channelVolumeBaseline: ChannelVector
  /** Formation shape pushes chances toward the channels its slots naturally serve. */
  formationChannelBias: Record<string, Partial<ChannelVector>>
  /**
   * How strongly the lineup's own slot participation redistributes chance
   * volume. This is what makes a shape mechanical without a hand-written table
   * per formation: fielding two wingbacks generates more wide chances, not
   * merely better ones. The effect is zero-mean, so it never changes the total.
   */
  slotParticipationVolumeWeight: number
  /** Each recipe weights channels by a vector, so overlapping recipes blend. */
  recipeChannelBias: Record<string, Partial<ChannelVector>>
  philosophyChannelBias: Record<string, PhilosophyChannelBias>
  /** Scales a recipe's channel vector by its activation stage. */
  synergyChannelStrengthByStage: Record<'Emerging' | 'Activated', number>
  /** Extra channel weight a manager contributes to their specialty recipe. */
  managerChannelMultiplier: number
  randomStrengthSwing: number
  chanceEventsPerSide: number
  baseChanceProbability: number
  chanceProbabilityPerStrengthPoint: number
  minChanceProbability: number
  maxChanceProbability: number
  penaltyRegulationKicks: number
  penaltySuddenDeathRounds: number
  penaltyConversionProbability: number
}

export interface MarketOffer {
  player: Player
  price: number
}

export interface TransferMarketState {
  kind: MarketWindowKind
  rerollIndex: number
  offers: MarketOffer[]
}

export interface StandingsRow {
  clubId: string
  played: number
  wins: number
  draws: number
  losses: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
}

export interface SeasonState {
  seed: CampaignSeed
  division: number
  phase: SeasonPhase
  matchday: Matchday
  clubs: Record<string, SeasonClub>
  fixtures: Fixture[]
  results: MatchResult[]
  market?: TransferMarketState
  standings?: StandingsRow[]
  promotionCandidateIds?: string[]
  promotionWinnerClubId?: string
  promotionPlayoff?: PromotionPlayoffState
}

export interface PromotionPlayoffState {
  round: number
  contenderClubIds: string[]
  byeClubIds: string[]
  fixtures: Fixture[]
}

export type MatchOutcome = 'win' | 'draw' | 'loss'

export interface DivisionConfig {
  division: number
  clubsPerDivision: number
  matchdays: number
  pointsForWin: number
  pointsForDraw: number
  matchRewardByOutcome: Record<MatchOutcome, number>
  promotionReward: number
}

export interface RandomSource {
  next(): number
  integer(minInclusive: number, maxInclusive: number): number
  choose<T>(values: readonly T[]): T
}

export interface MarketConfig {
  offersPerWindow: number
  rerollLimit: number
  rerollCost: number
  sellValueMultiplier: number
  priceByPlayerId: Record<string, number>
  rarityWeights: Record<Player['rarity'], number>
}

export type MarketActionError =
  | 'offer-not-found'
  | 'player-already-owned'
  | 'bench-full'
  | 'insufficient-funds'
  | 'reroll-limit-reached'
  | 'market-pool-exhausted'
  | 'player-not-on-bench'
  | 'player-price-missing'
  | 'market-closed'

export type MarketActionResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: MarketActionError }
