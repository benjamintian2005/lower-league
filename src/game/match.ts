import type { Player } from '../types/game'
import { evaluateSynergies } from './synergies'
import type { ChannelOutcome, ChannelVector, Fixture, FormationDefinition, MatchChannel, MatchFactor, MatchResult, MatchSimulationConfig, RandomSource, SeasonClub, StrengthAdjustment, TeamMatchBreakdown } from './domain'
import { MATCH_CHANNELS } from './domain'
import { FORMATIONS } from './formations'

const ATTRIBUTE_KEYS = ['pace', 'passing', 'defending', 'shooting', 'physical', 'vision'] as const

/** Reads naturally after a verb: "3 chances <label>". */
const CHANNEL_LABEL: Record<MatchChannel, string> = {
  transition: 'in transition',
  'build-up': 'through build-up',
  wide: 'from wide areas',
  central: 'through the middle',
  direct: 'direct to the forwards',
}

/** Reads naturally in a list: "shifts play toward <noun> and <noun>". */
const CHANNEL_NOUN: Record<MatchChannel, string> = {
  transition: 'the counter',
  'build-up': 'patient build-up',
  wide: 'the flanks',
  central: 'midfield control',
  direct: 'direct balls forward',
}

function listChannels(channels: MatchChannel[], noun: Record<MatchChannel, string>) {
  const names = channels.map((channel) => noun[channel])
  if (names.length === 0) return 'nothing in particular'
  if (names.length === 1) return names[0]
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
}

function weightedAttributes(player: Player, weights: Record<(typeof ATTRIBUTE_KEYS)[number], number>) {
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

function emptyVector(): ChannelVector {
  return { transition: 0, 'build-up': 0, wide: 0, central: 0, direct: 0 }
}

function addVector(target: ChannelVector, source: Partial<ChannelVector>, scale = 1) {
  for (const channel of MATCH_CHANNELS) target[channel] += (source[channel] ?? 0) * scale
  return target
}

/**
 * Splits a whole-number chance budget across channels in proportion to their
 * weights. The remainder goes to the largest fractional parts, with the channel
 * order breaking ties, so the allocation is deterministic for a given input.
 */
function allocateChances(weights: ChannelVector, budget: number): Record<MatchChannel, number> {
  const total = MATCH_CHANNELS.reduce((sum, channel) => sum + Math.max(0, weights[channel]), 0)
  const allocation = { transition: 0, 'build-up': 0, wide: 0, central: 0, direct: 0 }
  if (total <= 0 || budget <= 0) return allocation

  const exact = MATCH_CHANNELS.map((channel) => ({ channel, value: (Math.max(0, weights[channel]) / total) * budget }))
  for (const entry of exact) allocation[entry.channel] = Math.floor(entry.value)

  let remaining = budget - MATCH_CHANNELS.reduce((sum, channel) => sum + allocation[channel], 0)
  const byFraction = [...exact].sort((left, right) => (right.value % 1) - (left.value % 1)
    || MATCH_CHANNELS.indexOf(left.channel) - MATCH_CHANNELS.indexOf(right.channel))
  for (let index = 0; remaining > 0; index += 1, remaining -= 1) {
    allocation[byFraction[index % byFraction.length].channel] += 1
  }
  return allocation
}

interface TeamProfile {
  clubId: string
  /** Attacking rating per channel, including flat squad adjustments and swing. */
  attack: ChannelVector
  /** Resistance per channel, including the manager's defensive philosophy. */
  resistance: ChannelVector
  /** Relative share of the chance budget per channel. */
  volume: ChannelVector
  factors: MatchFactor[]
}

function buildTeamProfile(club: SeasonClub, seed: string, config: MatchSimulationConfig, random: RandomSource, formations: Record<string, FormationDefinition>): TeamProfile {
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

  // Flat squad-wide adjustments. These apply to every channel, as before.
  const fit = sumAdjustment(lineup.map(({ slot, player }) => positionFit(player, slot, config).adjustment))
  const role = sumAdjustment(lineup.map(({ player }) => config.roleAdjustmentByRole[player.role] ?? { attack: 0, defence: 0 }))
  const trait = sumAdjustment(lineup.flatMap(({ player }) => player.traits.map((name) => config.traitAdjustmentByName[name] ?? { attack: 0, defence: 0 })), lineup.length)
  const randomness = {
    attack: (random.next() * 2 - 1) * config.randomStrengthSwing,
    defence: (random.next() * 2 - 1) * config.randomStrengthSwing,
  }

  // Participation-weighted channel ratings. A player only contributes to a
  // channel to the extent their formation slot takes part in it, which is what
  // gives formation shape a mechanical consequence.
  const channelAttack = emptyVector()
  const channelResistance = emptyVector()
  for (const channel of MATCH_CHANNELS) {
    let attackTotal = 0
    let defenceTotal = 0
    let participationTotal = 0
    for (const { slot, player } of lineup) {
      const participation = config.slotChannelParticipation[slot.role]?.[channel] ?? 0
      if (participation === 0) continue
      attackTotal += weightedAttributes(player, config.channelAttackWeights[channel]) * participation
      defenceTotal += weightedAttributes(player, config.channelDefenceWeights[channel]) * participation
      participationTotal += participation
    }
    channelAttack[channel] = participationTotal === 0 ? 0 : attackTotal / participationTotal
    channelResistance[channel] = participationTotal === 0 ? 0 : defenceTotal / participationTotal
  }

  const progress = evaluateSynergies(lineup.map(({ player }) => player))
  const formationEase = config.formationSynergyEaseByFormationId[formation.id] ?? {}
  const activeRecipes = progress.filter((entry) => entry.stage !== 'Dormant')

  // Recipes and the manager shift which channels the team plays through.
  const recipeVolume = emptyVector()
  const synergy = activeRecipes.reduce((sum, entry) => {
    const stageValue = config.synergyStrengthByStage[entry.stage as 'Emerging' | 'Activated']
    const ease = formationEase[entry.recipe.id] ?? 0
    const contribution = stageValue * (1 + ease)
    const channelScale = config.synergyChannelStrengthByStage[entry.stage as 'Emerging' | 'Activated'] * (1 + ease)
    addVector(recipeVolume, config.recipeChannelBias[entry.recipe.id] ?? {}, channelScale)
    return { attack: sum.attack + contribution, defence: sum.defence + contribution * 0.75 }
  }, { attack: 0, defence: 0 })

  const specialty = activeRecipes.find((entry) => entry.recipe.id === club.manager.specialtySynergyId)
  const specialtyBase = specialty
    ? config.synergyStrengthByStage[specialty.stage as 'Emerging' | 'Activated'] * (1 + (formationEase[specialty.recipe.id] ?? 0))
    : 0
  const formationBonus = club.manager.preferredFormationId === formation.id ? config.preferredFormationBonus : 0
  const manager = {
    attack: specialtyBase * config.managerSpecialtyMultiplier + formationBonus,
    defence: specialtyBase * config.managerSpecialtyMultiplier * 0.75 + formationBonus,
  }
  if (specialty) addVector(recipeVolume, config.recipeChannelBias[specialty.recipe.id] ?? {}, config.managerChannelMultiplier)

  // Philosophy is read here. It changes both what the side creates and what it denies.
  const philosophy = config.philosophyChannelBias[club.manager.philosophy]

  // The shape's own slots redistribute chance volume. Fielding two wingbacks
  // creates more wide chances, not merely better ones. Zero-mean, so the total
  // chance budget is unchanged.
  const participationTotals = emptyVector()
  for (const { slot } of lineup) addVector(participationTotals, config.slotChannelParticipation[slot.role] ?? {})
  const participationMean = MATCH_CHANNELS.reduce((sum, channel) => sum + participationTotals[channel], 0) / MATCH_CHANNELS.length

  const volume = addVector(emptyVector(), config.channelVolumeBaseline)
  if (participationMean > 0) {
    for (const channel of MATCH_CHANNELS) {
      volume[channel] += config.slotParticipationVolumeWeight * (participationTotals[channel] / participationMean - 1)
    }
  }
  addVector(volume, config.formationChannelBias[formation.id] ?? {})
  addVector(volume, recipeVolume)
  if (philosophy) addVector(volume, philosophy.volume)
  for (const channel of MATCH_CHANNELS) volume[channel] = Math.max(0, volume[channel])

  const attack = emptyVector()
  const resistance = emptyVector()
  const flatAttack = fit.attack + role.attack + trait.attack + synergy.attack + manager.attack + randomness.attack
  const flatDefence = fit.defence + role.defence + trait.defence + synergy.defence + manager.defence + randomness.defence
  for (const channel of MATCH_CHANNELS) {
    attack[channel] = channelAttack[channel] + flatAttack
    resistance[channel] = channelResistance[channel] + flatDefence + (philosophy?.resistance[channel] ?? 0)
  }

  const volumeTotal = MATCH_CHANNELS.reduce((sum, channel) => sum + volume[channel], 0)
  const leadChannel = [...MATCH_CHANNELS].sort((left, right) => volume[right] - volume[left])[0]
  const meanAttributes = MATCH_CHANNELS.reduce((sum, channel) => sum + channelAttack[channel], 0) / MATCH_CHANNELS.length
  const meanResistance = MATCH_CHANNELS.reduce((sum, channel) => sum + channelResistance[channel], 0) / MATCH_CHANNELS.length

  const factors: MatchFactor[] = [
    { kind: 'attributes', label: 'Player attributes', value: (meanAttributes + meanResistance) / 2, explanation: `Participation-weighted starters average ${meanAttributes.toFixed(1)} creating and ${meanResistance.toFixed(1)} resisting across the five channels.` },
    { kind: 'position-fit', label: 'Position fit', value: (fit.attack + fit.defence) / 2, explanation: `${lineup.filter(({ slot, player }) => positionFit(player, slot, config).fit === 'natural').length} natural fits; secondary positions and out-of-position slots apply configured adjustments.` },
    { kind: 'roles', label: 'Player roles', value: (role.attack + role.defence) / 2, explanation: `Roles add ${role.attack.toFixed(1)} attack and ${role.defence.toFixed(1)} defence strength.` },
    { kind: 'traits', label: 'Player traits', value: (trait.attack + trait.defence) / 2, explanation: `Traits add ${trait.attack.toFixed(1)} attack and ${trait.defence.toFixed(1)} defence strength.` },
    { kind: 'synergy', label: 'Role combinations', value: (synergy.attack + synergy.defence) / 2, explanation: activeRecipes.length === 0
      ? `No role recipe is active, so the side has no preferred route to goal.`
      : `${activeRecipes.map((entry) => `${entry.recipe.name} (${entry.stage})`).join(', ')}; in a ${formation.name} that leans the attack ${CHANNEL_LABEL[leadChannel]}.` },
    { kind: 'manager', label: 'Manager influence', value: (manager.attack + manager.defence) / 2, explanation: philosophy
      ? `${club.manager.name} plays ${club.manager.philosophy.toLowerCase()}: the side looks for ${listChannels(MATCH_CHANNELS.filter((channel) => (philosophy.volume[channel] ?? 0) > 0), CHANNEL_NOUN)}, and defends ${listChannels(MATCH_CHANNELS.filter((channel) => (philosophy.resistance[channel] ?? 0) > 0), CHANNEL_NOUN)} harder.`
      : `${club.manager.name} amplifies ${specialty?.recipe.name ?? 'no active specialty'} and adds ${formationBonus.toFixed(1)} for the preferred formation.` },
    { kind: 'randomness', label: 'Seeded match swing', value: (randomness.attack + randomness.defence) / 2, explanation: `Fixture seed ${seed} applies ${randomness.attack >= 0 ? '+' : ''}${randomness.attack.toFixed(1)} attack and ${randomness.defence >= 0 ? '+' : ''}${randomness.defence.toFixed(1)} defence variation.` },
    { kind: 'channels', label: 'Route to goal', value: volumeTotal === 0 ? 0 : volume[leadChannel] / volumeTotal, explanation: `${MATCH_CHANNELS.map((channel) => `${CHANNEL_LABEL[channel]} ${((volume[channel] / (volumeTotal || 1)) * 100).toFixed(0)}%`).join(', ')}.` },
  ]

  return { clubId: club.id, attack, resistance, volume, factors }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/**
 * Resolves one side's chances. The per-side budget is unchanged from the single
 * pool model; only the distribution across channels and the resistance each
 * chance meets are new, which keeps scoring rates comparable to the Phase 2.1
 * baseline.
 */
function resolveChannels(attacker: TeamProfile, defender: TeamProfile, config: MatchSimulationConfig, random: RandomSource) {
  const allocation = allocateChances(attacker.volume, config.chanceEventsPerSide)
  const channels: ChannelOutcome[] = []
  let goals = 0

  for (const channel of MATCH_CHANNELS) {
    const chances = allocation[channel]
    const conversion = clamp(
      config.baseChanceProbability + (attacker.attack[channel] - defender.resistance[channel]) * config.chanceProbabilityPerStrengthPoint,
      config.minChanceProbability,
      config.maxChanceProbability,
    )
    let channelGoals = 0
    for (let chance = 0; chance < chances; chance += 1) {
      if (random.next() < conversion) channelGoals += 1
    }
    goals += channelGoals
    channels.push({
      channel,
      chances,
      goals: channelGoals,
      attackRating: attacker.attack[channel],
      resistanceFaced: defender.resistance[channel],
      conversion,
    })
  }

  return { goals, channels }
}

function summarise(profile: TeamProfile, channels: ChannelOutcome[], config: MatchSimulationConfig): TeamMatchBreakdown {
  const totalChances = channels.reduce((sum, entry) => sum + entry.chances, 0) || 1
  const attackStrength = channels.reduce((sum, entry) => sum + entry.attackRating * entry.chances, 0) / totalChances
  const defenceStrength = MATCH_CHANNELS.reduce((sum, channel) => sum + profile.resistance[channel], 0) / MATCH_CHANNELS.length
  const scored = channels.filter((entry) => entry.goals > 0)
  const topChannel = [...channels].sort((left, right) => right.chances - left.chances)[0]

  const factors = profile.factors.map((factor) => factor.kind !== 'channels' ? factor : {
    ...factor,
    explanation: `${channels.filter((entry) => entry.chances > 0).map((entry) => `${entry.chances} ${CHANNEL_LABEL[entry.channel]}`).join(', ')} out of ${config.chanceEventsPerSide} chances. ${scored.length === 0
      ? 'None were converted.'
      : `${scored.map((entry) => `${entry.goals} scored ${CHANNEL_LABEL[entry.channel]}`).join(' and ')}.`}`,
  })

  return {
    clubId: profile.clubId,
    attackStrength,
    defenceStrength,
    channels,
    factors: factors.map((factor) => factor.kind !== 'synergy' ? factor : {
      ...factor,
      explanation: `${factor.explanation} Most chances came ${CHANNEL_LABEL[topChannel.channel]}.`,
    }),
  }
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
  const homeProfile = buildTeamProfile(homeClub, seed, config, random, formations)
  const awayProfile = buildTeamProfile(awayClub, seed, config, random, formations)
  const home = resolveChannels(homeProfile, awayProfile, config, random)
  const away = resolveChannels(awayProfile, homeProfile, config, random)
  const penaltyWinnerClubId = fixture.isPromotionPlayoff && home.goals === away.goals
    ? shootoutWinner(homeClub.id, awayClub.id, config, random)
    : undefined

  return {
    fixtureId: fixture.id,
    seed,
    homeGoals: home.goals,
    awayGoals: away.goals,
    homeBreakdown: summarise(homeProfile, home.channels, config),
    awayBreakdown: summarise(awayProfile, away.channels, config),
    promotionPlayoff: fixture.isPromotionPlayoff,
    penaltyWinnerClubId,
  }
}
