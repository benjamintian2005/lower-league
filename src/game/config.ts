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
    '4-3-3': { 'wide-overload': 0.18, 'controlled-build-up': 0.14, 'direct-outlet': 0.08 },
    '4-2-3-1': { 'midfield-control': 0.2, 'controlled-build-up': 0.12, 'transition-attack': 0.1 },
  },

  /**
   * Which attributes decide whether a team is good at creating through a
   * channel. These are deliberately narrow: a side that is quick and strong
   * threatens in transition, a side that passes and sees threatens in build-up.
   */
  channelAttackWeights: {
    transition: { pace: 4, passing: 1, defending: 0, shooting: 2, physical: 2, vision: 1 },
    'build-up': { pace: 0, passing: 4, defending: 0, shooting: 1, physical: 1, vision: 4 },
    wide: { pace: 3, passing: 3, defending: 0, shooting: 1, physical: 1, vision: 2 },
    central: { pace: 1, passing: 3, defending: 1, shooting: 1, physical: 1, vision: 4 },
    direct: { pace: 1, passing: 1, defending: 0, shooting: 4, physical: 4, vision: 1 },
  },

  /** Which attributes decide whether a team can stop each channel. */
  channelDefenceWeights: {
    transition: { pace: 4, passing: 0, defending: 3, shooting: 0, physical: 2, vision: 1 },
    'build-up': { pace: 1, passing: 1, defending: 4, shooting: 0, physical: 2, vision: 2 },
    wide: { pace: 3, passing: 0, defending: 4, shooting: 0, physical: 2, vision: 1 },
    central: { pace: 1, passing: 1, defending: 4, shooting: 0, physical: 1, vision: 3 },
    direct: { pace: 0, passing: 0, defending: 4, shooting: 0, physical: 5, vision: 1 },
  },

  /**
   * How much each formation slot takes part in a channel. This is what makes
   * formation shape mechanical: a 5-3-2 fields two wingbacks and so brings more
   * wide participation than a shape that fields one.
   */
  slotChannelParticipation: {
    goalkeeper: { 'build-up': 0.6 },
    'centre-back': { 'build-up': 0.8, direct: 0.3, transition: 0.3 },
    wingback: { wide: 1.6, transition: 0.7, 'build-up': 0.3 },
    'defensive-midfield': { central: 1.2, transition: 0.9, 'build-up': 0.7 },
    'central-midfield': { central: 1.4, 'build-up': 1, transition: 0.6, wide: 0.3 },
    'attacking-midfield': { central: 1.3, 'build-up': 0.8, direct: 0.5, wide: 0.5 },
    striker: { direct: 1.6, transition: 1.1, central: 0.3, wide: 0.3 },
  },

  /** Share of the chance budget each channel starts with before any bias. */
  channelVolumeBaseline: { transition: 1, 'build-up': 1, wide: 1, central: 1, direct: 1 },

  /**
   * Hand tuning on top of the shape's own slot participation. Experiment-only
   * formation ids are keyed too so the Phase 2.2 confound (ease and bias
   * configured for 5-3-2 alone) cannot reappear.
   */
  formationChannelBias: {
    '5-3-2': { wide: 0.2, direct: 0.15, 'build-up': -0.15, central: -0.2 },
    '4-3-3': { wide: 0.15, 'build-up': 0.15, direct: -0.15, transition: -0.15 },
    '4-2-3-1': { central: 0.25, 'build-up': 0.1, wide: -0.15, direct: -0.2 },
    'experiment-4-3-3': { wide: 0.15, 'build-up': 0.15, direct: -0.15, transition: -0.15 },
    'experiment-4-2-3-1': { central: 0.25, 'build-up': 0.1, wide: -0.15, direct: -0.2 },
  },
  slotParticipationVolumeWeight: 0.6,

  /**
   * Each recipe weights channels by a vector rather than a flag, so a squad
   * running two overlapping recipes blends their signatures instead of
   * switching between them.
   */
  recipeChannelBias: {
    'transition-attack': { transition: 1, direct: 0.3, central: 0.1 },
    'controlled-build-up': { 'build-up': 1, central: 0.35 },
    'wide-overload': { wide: 1, direct: 0.3, transition: 0.15 },
    'midfield-control': { central: 1, 'build-up': 0.4, transition: 0.2 },
    'direct-outlet': { direct: 1, wide: 0.3 },
  },

  /**
   * Philosophies change both what a side creates and what it denies. These are
   * the situation definitions proposed in Phase 2.2 and left untested there.
   */
  philosophyChannelBias: {
    // A low block: compact in the middle and around its own box, and willing
    // to concede the flanks and the first pass to get there.
    Counterattack: {
      volume: { transition: 0.5, direct: 0.25, 'build-up': -0.3, central: -0.2 },
      resistance: { central: 2.5, direct: 1.2, wide: -1.2, transition: -0.5 },
    },
    // Keeping the ball is itself the defence: the opponent rarely gets to run.
    Possession: {
      volume: { 'build-up': 0.5, central: 0.3, direct: -0.3, transition: -0.25 },
      resistance: { transition: 2.5, direct: 1, wide: -1 },
    },
    // Pressing the first pass strangles build-up and squeezes the flanks, at
    // the cost of being played over the top.
    Gegenpress: {
      volume: { transition: 0.45, wide: 0.25, central: 0.1, direct: -0.3 },
      resistance: { 'build-up': 3, wide: 1, direct: -1.5, transition: -0.8 },
    },

    /*
     * The shipped managers keep their own named philosophies rather than being
     * relabelled into the three canonical ones. Each is a real entry, so every
     * club in Division 10 now creates and denies something different. This is
     * also the cheapest fix for opponents reading as tactical clones.
     */
    'Patient transitions': {
      volume: { 'build-up': 0.4, central: 0.25, transition: 0.1, direct: -0.35 },
      resistance: { central: 1.8, transition: 1, wide: -1 },
    },
    'Fast transitions': {
      volume: { transition: 0.55, direct: 0.3, 'build-up': -0.35, central: -0.25 },
      resistance: { central: 2.2, direct: 1, wide: -1.2, 'build-up': -0.5 },
    },
    'Wide pressure': {
      volume: { wide: 0.5, transition: 0.2, direct: 0.15, central: -0.3 },
      resistance: { wide: 2.4, 'build-up': 1.2, central: -1, direct: -0.8 },
    },
    'Midfield control': {
      volume: { central: 0.5, 'build-up': 0.3, wide: -0.25, direct: -0.3 },
      resistance: { central: 2.6, 'build-up': 0.8, transition: -0.6, direct: -0.8 },
    },
  },

  synergyChannelStrengthByStage: { Emerging: 0.700, Activated: 2.0 },
  managerChannelMultiplier: 0.45,
  randomStrengthSwing: 2.5,
  /*
   * Phase 2.3 raised the chance budget from 8 to 20 and divided every
   * probability by the same factor of 2.5. Expected goals per side are
   * unchanged (8 x 0.12 = 20 x 0.048), but five channels can no longer be
   * meaningfully split across 8 chances: the shares quantised to eighths and
   * channels tied constantly. Twenty chances give the distribution resolution.
   */
  chanceEventsPerSide: 20,
  baseChanceProbability: 0.048,
  chanceProbabilityPerStrengthPoint: 0.0012,
  minChanceProbability: 0.016,
  maxChanceProbability: 0.12,
  penaltyRegulationKicks: 5,
  penaltySuddenDeathRounds: 10,
  penaltyConversionProbability: 0.76,
}
