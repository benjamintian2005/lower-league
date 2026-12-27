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

export type MatchFactorKind = 'attributes' | 'position-fit' | 'roles' | 'traits' | 'synergy' | 'manager' | 'randomness'

export interface MatchFactor {
  kind: MatchFactorKind
  label: string
  value: number
  explanation: string
}

export interface TeamMatchBreakdown {
  clubId: string
  attackStrength: number
  defenceStrength: number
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

export interface MatchSimulationConfig {
  weightsBySlotRole: Record<FormationSlotRole, MatchSlotWeights>
  positionFitAdjustment: Record<'natural' | 'secondary' | 'out-of-position', StrengthAdjustment>
  roleAdjustmentByRole: Record<string, StrengthAdjustment>
  traitAdjustmentByName: Record<string, StrengthAdjustment>
  synergyStrengthByStage: Record<'Emerging' | 'Activated', number>
  managerSpecialtyMultiplier: number
  preferredFormationBonus: number
  formationSynergyEaseByFormationId: Record<string, Record<string, number>>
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
