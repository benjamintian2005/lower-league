import type { Player } from '../types/game'
import { evaluateSynergies } from './synergies'
import type { Fixture, FormationDefinition, MatchFactor, MatchResult, MatchSimulationConfig, RandomSource, SeasonClub, StrengthAdjustment } from './domain'
import { FORMATIONS } from './formations'

const ATTRIBUTE_KEYS = ['pace', 'passing', 'defending', 'shooting', 'physical', 'vision'] as const

function weightedAttributes(player: Player, weights: MatchSimulationConfig['weightsBySlotRole'][keyof MatchSimulationConfig['weightsBySlotRole']]['attack']) {
  const totalWeight = ATTRIBUTE_KEYS.reduce((total, key) => total + weights[key], 0)
  if (totalWeight === 0) return 0
  return ATTRIBUTE_KEYS.reduce((total, key) => total + player.attributes[key] * weights[key], 0) / totalWeight
}

function sumAdjustment(adjustments: StrengthAdjustment[], divisor = adjustments.length) {
  if (adjustments.length === 0 || divisor === 0) return { attack: 0, defence: 0 }
  return adjustments.reduce((sum, adjustment) => ({
    attack: sum.attack + adjustment.attack / divisor,
    defence: sum.defence + adjustment.defence / divisor,
  }), { attack: 0, defence: 0 })
}

function positionFit(player: Player, slot: FormationDefinition['slots'][number], config: MatchSimulationConfig) {
  const fit = slot.naturalPositions.includes(player.position)
    ? 'natural'
    : player.secondaryPosition && slot.naturalPositions.includes(player.secondaryPosition)
      ? 'secondary'
      : 'out-of-position'
  return { fit, adjustment: config.positionFitAdjustment[fit] }
}

function buildTeamBreakdown(club: SeasonClub, seed: string, config: MatchSimulationConfig, random: RandomSource, formations: Record<string, FormationDefinition>): MatchResult['homeBreakdown'] {
  const formation = formations[club.squad.formationId]
  if (!formation) throw new RangeError(`Unknown formation: ${club.squad.formationId}`)

  const assignedSlotIds = club.squad.lineup.map((lineupSlot) => lineupSlot.id)
  const assignedPlayerIds = club.squad.lineup.map((lineupSlot) => lineupSlot.playerId)
  const uniqueSlotIds = new Set(assignedSlotIds)
  const uniquePlayerIds = new Set(assignedPlayerIds)
  const formationSlotIds = new Set(formation.slots.map((slot) => slot.id))
  if (
    assignedSlotIds.length !== formation.slots.length
    || uniqueSlotIds.size !== assignedSlotIds.length
    || formation.slots.some((slot) => !uniqueSlotIds.has(slot.id))
    || assignedSlotIds.some((slotId) => !formationSlotIds.has(slotId))
  ) {
    throw new RangeError(`Invalid lineup for ${club.id}: every ${formation.id} slot must appear exactly once.`)
  }
  if (uniquePlayerIds.size !== assignedPlayerIds.length) {
    throw new RangeError(`Invalid lineup for ${club.id}: each player may appear at most once.`)
  }

  const lineup = club.squad.lineup.map((lineupSlot) => {
    const slot = formation.slots.find((candidate) => candidate.id === lineupSlot.id)
    const player = club.roster[lineupSlot.playerId]
    if (!slot || !player) throw new RangeError(`Invalid lineup slot ${lineupSlot.id} for club ${club.id}.`)
    return { slot, player }
  })
  const attributes = lineup.reduce((sum, { slot, player }) => ({
    attack: sum.attack + weightedAttributes(player, config.weightsBySlotRole[slot.role].attack) / lineup.length,
    defence: sum.defence + weightedAttributes(player, config.weightsBySlotRole[slot.role].defence) / lineup.length,
  }), { attack: 0, defence: 0 })

  const fit = sumAdjustment(lineup.map(({ slot, player }) => positionFit(player, slot, config).adjustment))
  const role = sumAdjustment(lineup.map(({ player }) => config.roleAdjustmentByRole[player.role] ?? { attack: 0, defence: 0 }))
  const trait = sumAdjustment(lineup.flatMap(({ player }) => player.traits.map((name) => config.traitAdjustmentByName[name] ?? { attack: 0, defence: 0 })), lineup.length)

  const starters = lineup.map(({ player }) => player)
  const progress = evaluateSynergies(starters)
  const formationEase = config.formationSynergyEaseByFormationId[formation.id] ?? {}
  const synergy = progress.reduce((sum, entry) => {
    if (entry.stage === 'Dormant') return sum
    const stageValue = config.synergyStrengthByStage[entry.stage]
    const ease = formationEase[entry.recipe.id] ?? 0
    const contribution = stageValue * (1 + ease)
    return { attack: sum.attack + contribution, defence: sum.defence + contribution * 0.75 }
  }, { attack: 0, defence: 0 })

  const specialty = progress.find((entry) => entry.recipe.id === club.manager.specialtySynergyId && entry.stage !== 'Dormant')
  const specialtyStage = specialty?.stage
  const specialtyBase = specialty && specialtyStage && specialtyStage !== 'Dormant'
    ? config.synergyStrengthByStage[specialtyStage] * (1 + (formationEase[specialty.recipe.id] ?? 0))
    : 0
  const formationBonus = club.manager.preferredFormationId === formation.id ? config.preferredFormationBonus : 0
  const manager = {
    attack: specialtyBase * config.managerSpecialtyMultiplier + formationBonus,
    defence: specialtyBase * config.managerSpecialtyMultiplier * 0.75 + formationBonus,
  }

  const randomness = {
    attack: (random.next() * 2 - 1) * config.randomStrengthSwing,
    defence: (random.next() * 2 - 1) * config.randomStrengthSwing,
  }
  const attackStrength = attributes.attack + fit.attack + role.attack + trait.attack + synergy.attack + manager.attack + randomness.attack
  const defenceStrength = attributes.defence + fit.defence + role.defence + trait.defence + synergy.defence + manager.defence + randomness.defence
  const factors: MatchFactor[] = [
    { kind: 'attributes', label: 'Player attributes', value: (attributes.attack + attributes.defence) / 2, explanation: `Position-weighted starters average ${attributes.attack.toFixed(1)} in attack and ${attributes.defence.toFixed(1)} in defence.` },
    { kind: 'position-fit', label: 'Position fit', value: (fit.attack + fit.defence) / 2, explanation: `${lineup.filter(({ slot, player }) => positionFit(player, slot, config).fit === 'natural').length} natural fits; secondary positions and out-of-position slots apply configured adjustments.` },
    { kind: 'roles', label: 'Player roles', value: (role.attack + role.defence) / 2, explanation: `Roles add ${role.attack.toFixed(1)} attack and ${role.defence.toFixed(1)} defence strength.` },
    { kind: 'traits', label: 'Player traits', value: (trait.attack + trait.defence) / 2, explanation: `Traits add ${trait.attack.toFixed(1)} attack and ${trait.defence.toFixed(1)} defence strength.` },
    { kind: 'synergy', label: 'Role combinations', value: (synergy.attack + synergy.defence) / 2, explanation: `${progress.filter((entry) => entry.stage !== 'Dormant').length} role recipes contribute; formation ${formation.name} adjusts recipe access.` },
    { kind: 'manager', label: 'Manager influence', value: (manager.attack + manager.defence) / 2, explanation: `${club.manager.name} amplifies ${specialty?.recipe.name ?? 'no active specialty'} and adds ${formationBonus.toFixed(1)} for the preferred formation.` },
    { kind: 'randomness', label: 'Seeded match swing', value: (randomness.attack + randomness.defence) / 2, explanation: `Fixture seed ${seed} applies ${randomness.attack >= 0 ? '+' : ''}${randomness.attack.toFixed(1)} attack and ${randomness.defence >= 0 ? '+' : ''}${randomness.defence.toFixed(1)} defence variation.` },
  ]

  return { clubId: club.id, attackStrength, defenceStrength, factors }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function scoreChances(attack: number, defence: number, config: MatchSimulationConfig, random: RandomSource) {
  const chance = clamp(
    config.baseChanceProbability + (attack - defence) * config.chanceProbabilityPerStrengthPoint,
    config.minChanceProbability,
    config.maxChanceProbability,
  )
  let goals = 0
  for (let chanceIndex = 0; chanceIndex < config.chanceEventsPerSide; chanceIndex += 1) {
    if (random.next() < chance) goals += 1
  }
  return goals
}

function shootoutWinner(homeClubId: string, awayClubId: string, config: MatchSimulationConfig, random: RandomSource) {
  let homeGoals = 0
  let awayGoals = 0
  for (let kick = 0; kick < config.penaltyRegulationKicks; kick += 1) {
    if (random.next() < config.penaltyConversionProbability) homeGoals += 1
    if (random.next() < config.penaltyConversionProbability) awayGoals += 1
  }
  if (homeGoals !== awayGoals) return homeGoals > awayGoals ? homeClubId : awayClubId

  for (let round = 0; round < config.penaltySuddenDeathRounds; round += 1) {
    const homeScores = random.next() < config.penaltyConversionProbability
    const awayScores = random.next() < config.penaltyConversionProbability
    if (homeScores !== awayScores) return homeScores ? homeClubId : awayClubId
  }
  return random.choose([homeClubId, awayClubId])
}

export function simulateFixture(
  fixture: Fixture,
  homeClub: SeasonClub,
  awayClub: SeasonClub,
  seed: string,
  random: RandomSource,
  config: MatchSimulationConfig,
  formations: Record<string, FormationDefinition> = FORMATIONS,
): MatchResult {
  if (homeClub.id !== fixture.homeClubId || awayClub.id !== fixture.awayClubId) throw new RangeError(`Fixture ${fixture.id} clubs do not match the supplied home and away clubs.`)
  const homeBreakdown = buildTeamBreakdown(homeClub, seed, config, random, formations)
  const awayBreakdown = buildTeamBreakdown(awayClub, seed, config, random, formations)
  const homeGoals = scoreChances(homeBreakdown.attackStrength, awayBreakdown.defenceStrength, config, random)
  const awayGoals = scoreChances(awayBreakdown.attackStrength, homeBreakdown.defenceStrength, config, random)
  const penaltyWinnerClubId = fixture.isPromotionPlayoff && homeGoals === awayGoals
    ? shootoutWinner(homeClub.id, awayClub.id, config, random)
    : undefined

  return {
    fixtureId: fixture.id,
    seed,
    homeGoals,
    awayGoals,
    homeBreakdown,
    awayBreakdown,
    promotionPlayoff: fixture.isPromotionPlayoff,
    penaltyWinnerClubId,
  }
}
