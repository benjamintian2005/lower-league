import { describe, expect, it } from 'vitest'
import { STARTERS, STARTING_LINEUP } from '../data/players'
import { MATCH_CONFIG } from './config'
import type { Fixture, MatchFactor, SeasonClub } from './domain'
import { FIVE_THREE_TWO } from './formations'
import { simulateFixture } from './match'
import { createSeededRandom } from './random'

function club(id: string): SeasonClub {
  return {
    id,
    name: id,
    isPlayerClub: id === 'player',
    funds: 48,
    manager: { id: `coach-${id}`, name: `Coach ${id}`, preferredFormationId: '5-3-2', philosophy: 'Compact transitions', specialtySynergyId: 'controlled-build-up' },
    roster: Object.fromEntries(STARTERS.map((player) => [player.id, player])),
    squad: { formationId: '5-3-2', lineup: STARTING_LINEUP, benchPlayerIds: [] },
  }
}

const fixture: Fixture = { id: 'md1-fixture-1', matchday: 1, homeClubId: 'player', awayClubId: 'rival', isPromotionPlayoff: false }

function simulate(home = club('player'), away = club('rival'), matchFixture = fixture, config = MATCH_CONFIG, seed = 'test-match') {
  return simulateFixture(matchFixture, home, away, seed, createSeededRandom(seed), config)
}

function factor(factors: MatchFactor[], kind: MatchFactor['kind']) {
  return factors.find((entry) => entry.kind === kind)!
}

describe('explainable seeded match simulation', () => {
  it('reproduces the same result and breakdown from the same seed', () => {
    const first = simulate()
    const second = simulate()
    expect(second).toEqual(first)
    expect(first.homeBreakdown.factors.map((entry) => entry.kind)).toEqual([
      'attributes', 'position-fit', 'roles', 'traits', 'synergy', 'manager', 'randomness', 'channels',
    ])
    expect(first.homeBreakdown.attackStrength).toBeGreaterThan(0)
    expect(first.homeBreakdown.defenceStrength).toBeGreaterThan(0)
  })

  it('treats natural LB and RB as fits in the 5-3-2 wingback slots', () => {
    expect(FIVE_THREE_TWO.slots.find((slot) => slot.id === 'lb')).toMatchObject({ label: 'LWB', naturalPositions: expect.arrayContaining(['LB']) })
    expect(FIVE_THREE_TWO.slots.find((slot) => slot.id === 'rb')).toMatchObject({ label: 'RWB', naturalPositions: expect.arrayContaining(['RB']) })
    expect(factor(simulate().homeBreakdown.factors, 'position-fit').value).toBe(0)
  })

  it('rejects missing, duplicated, unknown, or extra formation slots', () => {
    const base = club('player')
    const missing = { ...base, squad: { ...base.squad, lineup: base.squad.lineup.slice(1) } }
    const duplicate = { ...base, squad: { ...base.squad, lineup: [...base.squad.lineup.slice(0, -1), { ...base.squad.lineup[0], playerId: 'emil-novak' }] } }
    const unknown = { ...base, squad: { ...base.squad, lineup: [...base.squad.lineup.slice(0, -1), { ...base.squad.lineup.at(-1)!, id: 'unknown-slot' }] } }
    const extra = { ...base, squad: { ...base.squad, lineup: [...base.squad.lineup, { ...base.squad.lineup[0], id: 'extra-slot', playerId: 'emil-novak' }] } }

    expect(() => simulate(missing)).toThrow(/every 5-3-2 slot must appear exactly once/)
    expect(() => simulate(duplicate)).toThrow(/every 5-3-2 slot must appear exactly once/)
    expect(() => simulate(unknown)).toThrow(/every 5-3-2 slot must appear exactly once/)
    expect(() => simulate(extra)).toThrow(/every 5-3-2 slot must appear exactly once/)
  })

  it('rejects a player assigned to more than one formation slot', () => {
    const repeatedPlayer = club('player')
    repeatedPlayer.squad = {
      ...repeatedPlayer.squad,
      lineup: repeatedPlayer.squad.lineup.map((slot, index) => index === 1 ? { ...slot, playerId: repeatedPlayer.squad.lineup[0].playerId } : slot),
    }

    expect(() => simulate(repeatedPlayer)).toThrow(/each player may appear at most once/)
  })

  it('rejects a lineup slot whose player is absent from the club roster', () => {
    const unknownPlayer = club('player')
    unknownPlayer.squad = {
      ...unknownPlayer.squad,
      lineup: unknownPlayer.squad.lineup.map((slot, index) => index === 0 ? { ...slot, playerId: 'missing-player' } : slot),
    }

    expect(() => simulate(unknownPlayer)).toThrow(/Invalid lineup slot gk for club player/)
  })

  it('does not use displayed overall a second time in match strength', () => {
    const inflatedOverall = club('player')
    inflatedOverall.roster = Object.fromEntries(Object.values(inflatedOverall.roster).map((player) => [player.id, { ...player, overall: 99 }]))
    const reducedOverall = club('player')
    reducedOverall.roster = Object.fromEntries(Object.values(reducedOverall.roster).map((player) => [player.id, { ...player, overall: 1 }]))

    expect(simulate(inflatedOverall)).toEqual(simulate(reducedOverall))
  })

  it('reflects attributes, roles, traits, synergies, and manager specialty in separate factors', () => {
    const base = club('player')
    const strongerAttributes = club('player')
    strongerAttributes.roster = Object.fromEntries(STARTERS.map((player) => [player.id, {
      ...player,
      attributes: {
        pace: Math.min(99, player.attributes.pace + 10),
        passing: Math.min(99, player.attributes.passing + 10),
        defending: Math.min(99, player.attributes.defending + 10),
        shooting: Math.min(99, player.attributes.shooting + 10),
        physical: Math.min(99, player.attributes.physical + 10),
        vision: Math.min(99, player.attributes.vision + 10),
      },
    }]))
    const withoutRoleCombinations = club('player')
    withoutRoleCombinations.roster = Object.fromEntries(STARTERS.map((player) => [player.id, { ...player, role: 'Defensive Stalwart' as const }]))
    const withoutTraits = club('player')
    withoutTraits.roster = Object.fromEntries(STARTERS.map((player) => [player.id, { ...player, traits: [] }]))
    const withoutSpecialty = club('player')
    withoutSpecialty.manager = { ...withoutSpecialty.manager, specialtySynergyId: 'not-active' }
    const withoutFormationEase = { ...MATCH_CONFIG, formationSynergyEaseByFormationId: {} }

    const baseBreakdown = simulate(base).homeBreakdown
    const attributeBreakdown = simulate(strongerAttributes).homeBreakdown
    const roleBreakdown = simulate(withoutRoleCombinations).homeBreakdown
    const traitBreakdown = simulate(withoutTraits).homeBreakdown
    const managerBreakdown = simulate(withoutSpecialty).homeBreakdown
    const formationBreakdown = simulate(base, club('rival'), fixture, withoutFormationEase).homeBreakdown

    expect(factor(attributeBreakdown.factors, 'attributes').value).toBeGreaterThan(factor(baseBreakdown.factors, 'attributes').value)
    expect(factor(roleBreakdown.factors, 'roles').value).toBeLessThan(factor(baseBreakdown.factors, 'roles').value)
    expect(factor(roleBreakdown.factors, 'synergy').value).toBeLessThan(factor(baseBreakdown.factors, 'synergy').value)
    expect(factor(traitBreakdown.factors, 'traits').value).toBe(0)
    expect(factor(baseBreakdown.factors, 'manager').value).toBeGreaterThan(factor(managerBreakdown.factors, 'manager').value)
    expect(factor(baseBreakdown.factors, 'synergy').value).toBe(factor(managerBreakdown.factors, 'synergy').value)
    expect(factor(baseBreakdown.factors, 'synergy').value).toBeGreaterThan(factor(formationBreakdown.factors, 'synergy').value)
  })

  it('penalizes secondary position deployment without preventing it', () => {
    const secondaryFit = club('player')
    const wingback = secondaryFit.roster['nico-silva']
    secondaryFit.roster = { ...secondaryFit.roster, 'nico-silva': { ...wingback, position: 'CM', secondaryPosition: 'LB' } }
    const breakdown = simulate(secondaryFit).homeBreakdown
    expect(factor(breakdown.factors, 'position-fit').value).toBeLessThan(0)
    expect(breakdown.attackStrength).toBeGreaterThan(0)
  })

  it('splits the whole chance budget across the five channels', () => {
    const { homeBreakdown } = simulate()
    expect(homeBreakdown.channels.map((entry) => entry.channel)).toEqual(['transition', 'build-up', 'wide', 'central', 'direct'])
    expect(homeBreakdown.channels.reduce((sum, entry) => sum + entry.chances, 0)).toBe(MATCH_CONFIG.chanceEventsPerSide)
    expect(homeBreakdown.channels.reduce((sum, entry) => sum + entry.goals, 0)).toBe(simulate().homeGoals)
    expect(homeBreakdown.channels.every((entry) => entry.goals <= entry.chances)).toBe(true)
  })

  it('lets manager philosophy change the result, which it could not before Phase 2.3', () => {
    const counter = club('player')
    counter.manager = { ...counter.manager, philosophy: 'Counterattack' }
    const possession = club('player')
    possession.manager = { ...possession.manager, philosophy: 'Possession' }

    const counterChannels = simulate(counter).homeBreakdown.channels
    const possessionChannels = simulate(possession).homeBreakdown.channels
    const share = (channels: typeof counterChannels, channel: string) => channels.find((entry) => entry.channel === channel)!.chances

    expect(share(counterChannels, 'transition')).toBeGreaterThan(share(possessionChannels, 'transition'))
    expect(share(possessionChannels, 'build-up')).toBeGreaterThan(share(counterChannels, 'build-up'))
  })

  it('lets philosophy change what the side resists, not only what it creates', () => {
    const counter = club('rival')
    counter.manager = { ...counter.manager, philosophy: 'Counterattack' }
    const gegen = club('rival')
    gegen.manager = { ...gegen.manager, philosophy: 'Gegenpress' }

    const vsCounter = simulate(club('player'), counter).homeBreakdown.channels
    const vsGegen = simulate(club('player'), gegen).homeBreakdown.channels
    const resistance = (channels: typeof vsCounter, channel: string) => channels.find((entry) => entry.channel === channel)!.resistanceFaced

    // A low block denies the middle; a press denies the first pass.
    expect(resistance(vsCounter, 'central')).toBeGreaterThan(resistance(vsGegen, 'central'))
    expect(resistance(vsGegen, 'build-up')).toBeGreaterThan(resistance(vsCounter, 'build-up'))
  })

  it('gives a recipe a channel signature rather than a flat strength bonus', () => {
    const base = club('player')
    // Completing Direct Outlet needs a Channel Runner alongside the Target
    // Forward and Pressing Forward the XI already fields.
    const directOutlet = club('player')
    directOutlet.roster = { ...directOutlet.roster, 'luca-vale': { ...directOutlet.roster['luca-vale'], role: 'Channel Runner' } }

    const baseChances = simulate(base).homeBreakdown.channels.find((entry) => entry.channel === 'direct')!.chances
    const recipeChances = simulate(directOutlet).homeBreakdown.channels.find((entry) => entry.channel === 'direct')!.chances
    expect(recipeChances).toBeGreaterThan(baseChances)
  })

  it('explains the result in football terms rather than component totals alone', () => {
    const result = simulate()
    const channels = factor(result.homeBreakdown.factors, 'channels')
    expect(channels.explanation).toMatch(/out of \d+ chances/)
    expect(channels.explanation).toMatch(result.homeGoals === 0 ? /None were converted/ : /scored (in transition|through build-up|from wide areas|through the middle|direct to the forwards)/)
  })

  it('resolves tied promotion playoff matches with a seeded shootout', () => {
    const playoffFixture = { ...fixture, isPromotionPlayoff: true }
    const noGoalsConfig = { ...MATCH_CONFIG, baseChanceProbability: 0, chanceProbabilityPerStrengthPoint: 0, minChanceProbability: 0, maxChanceProbability: 0 }
    const first = simulate(club('player'), club('rival'), playoffFixture, noGoalsConfig, 'playoff-seed')
    const second = simulate(club('player'), club('rival'), playoffFixture, noGoalsConfig, 'playoff-seed')
    expect(first.homeGoals).toBe(0)
    expect(first.awayGoals).toBe(0)
    expect(first.penaltyWinnerClubId).toMatch(/^(player|rival)$/)
    expect(second).toEqual(first)
  })
})
