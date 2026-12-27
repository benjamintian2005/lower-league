import { MARKET_POOL, STARTERS, INITIAL_FUNDS } from '../data/players'
import type { DivisionConfig, MarketConfig, MatchSimulationConfig } from './domain'
import { SLOT_ATTRIBUTE_WEIGHTS } from './player-rating'

/** Existing sale values are held constant while displayed overalls are reconciled to attributes. */
const STARTER_SALE_PRICE_BY_ID: Record<string, number> = {
  'ivo-markovic': 20,
  'nico-silva': 18,
  'amir-rahal': 19,
  'luca-vale': 18,
  'jonas-pike': 19,
  'mateo-reyes': 19,
  'oskar-venn': 19,
  'ravi-dyer': 20,
  'milo-arendt': 20,
  'idris-kone': 20,
  'emil-novak': 19,
}

/** Prototype tuning values. Keep them configurable and expect to revise after playtests. */
export const MARKET_CONFIG: MarketConfig = {
  offersPerWindow: 4,
  rerollLimit: 2,
  rerollCost: 3,
  sellValueMultiplier: 0.5,
  priceByPlayerId: Object.fromEntries([
    ...MARKET_POOL.map((player) => [player.id, player.price ?? 0]),
    ...STARTERS.map((player) => [player.id, STARTER_SALE_PRICE_BY_ID[player.id]]),
  ]),
  rarityWeights: { Common: 5, Uncommon: 3, Rare: 1.5, Elite: 0.5 },
}

export const SEASON_START_FUNDS = INITIAL_FUNDS

/** Division 10 economy and table values are prototype balance, not final tuning. */
export const DIVISION_10_CONFIG: DivisionConfig = {
  division: 10,
  clubsPerDivision: 4,
  matchdays: 3,
  pointsForWin: 3,
  pointsForDraw: 1,
  matchRewardByOutcome: { win: 8, draw: 4, loss: 2 },
  promotionReward: 24,
}

/** Prototype match tuning. All strengths are on a 0–100 player attribute scale. */
export const MATCH_CONFIG: MatchSimulationConfig = {
  weightsBySlotRole: SLOT_ATTRIBUTE_WEIGHTS,
  positionFitAdjustment: {
    natural: { attack: 0, defence: 0 },
    secondary: { attack: -1.5, defence: -1.5 },
    'out-of-position': { attack: -7, defence: -7 },
  },
  roleAdjustmentByRole: {
    'Sweeper Keeper': { attack: 0.4, defence: 1.2 },
    'Ball-Playing Defender': { attack: 1.6, defence: 0.2 },
    'Defensive Stalwart': { attack: 0, defence: 1.4 },
    Wingback: { attack: 1.2, defence: 0.4 },
    Anchor: { attack: 0.2, defence: 1.6 },
    'Deep-Lying Playmaker': { attack: 1.4, defence: 0.3 },
    'Box-to-Box': { attack: 0.8, defence: 0.8 },
    Creator: { attack: 1.7, defence: 0 },
    'Target Forward': { attack: 1.5, defence: 0.1 },
    'Channel Runner': { attack: 1.4, defence: 0.2 },
    'Pressing Forward': { attack: 0.9, defence: 0.7 },
  },
  traitAdjustmentByName: {
    'Quick off line': { attack: 0, defence: 0.6 },
    'Calm under pressure': { attack: 0.3, defence: 0.3 },
    'Endless engine': { attack: 0.6, defence: 0.2 },
    'Line breaker': { attack: 0.8, defence: 0 },
    'Aerial presence': { attack: 0.3, defence: 0.5 },
    Composed: { attack: 0.4, defence: 0.2 },
    'Overlap instinct': { attack: 0.8, defence: 0 },
    'Second-ball hunter': { attack: 0.1, defence: 0.7 },
    'Tempo setter': { attack: 0.8, defence: 0.1 },
    'Between the lines': { attack: 0.7, defence: 0 },
    'One-touch': { attack: 0.5, defence: 0 },
    'Near-post menace': { attack: 0.9, defence: 0 },
    'Blind-side run': { attack: 0.8, defence: 0.1 },
    'Late arrival': { attack: 0.6, defence: 0 },
    Relentless: { attack: 0.4, defence: 0.3 },
    'Brave passer': { attack: 0.7, defence: 0 },
    'First defender': { attack: 0.2, defence: 0.5 },
  },
  synergyStrengthByStage: { Emerging: 1.1, Activated: 2.4 },
  managerSpecialtyMultiplier: 0.3,
  preferredFormationBonus: 0.7,
  formationSynergyEaseByFormationId: {
    '5-3-2': { 'controlled-build-up': 0.12, 'wide-overload': 0.2, 'transition-attack': 0.08 },
  },
  randomStrengthSwing: 2.5,
  chanceEventsPerSide: 8,
  baseChanceProbability: 0.12,
  chanceProbabilityPerStrengthPoint: 0.003,
  minChanceProbability: 0.04,
  maxChanceProbability: 0.3,
  penaltyRegulationKicks: 5,
  penaltySuddenDeathRounds: 10,
  penaltyConversionProbability: 0.76,
}
