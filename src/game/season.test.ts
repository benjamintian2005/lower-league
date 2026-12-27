import { describe, expect, it } from 'vitest'
import { STARTERS, STARTING_LINEUP } from '../data/players'
import type { Fixture, MatchResult, SeasonClub, SeasonState } from './domain'
import { DIVISION_10_CONFIG } from './config'
import { closeSeasonTransferWindow, createDivision10Season, createRoundRobinFixtures, resolveMatchday, resolvePromotionPlayoffRound } from './season'
import { createSeededRandom } from './random'

function club(id: string, isPlayerClub = false): SeasonClub {
  return {
    id, name: id, isPlayerClub, funds: 48,
    manager: { id: `coach-${id}`, name: `Coach ${id}`, preferredFormationId: '5-3-2', philosophy: 'Compact transitions', specialtySynergyId: 'controlled-build-up' },
    roster: Object.fromEntries(STARTERS.map((player) => [player.id, player])),
    squad: { formationId: '5-3-2', lineup: STARTING_LINEUP, benchPlayerIds: [] },
  }
}

function result(fixture: Fixture, homeGoals: number, awayGoals: number, options: Partial<MatchResult> = {}): MatchResult {
  return {
    fixtureId: fixture.id,
    seed: `fixture/${fixture.id}`,
    homeGoals,
    awayGoals,
    homeBreakdown: { clubId: fixture.homeClubId, attackStrength: 50, defenceStrength: 50, channels: [], factors: [] },
    awayBreakdown: { clubId: fixture.awayClubId, attackStrength: 50, defenceStrength: 50, channels: [], factors: [] },
    promotionPlayoff: fixture.isPromotionPlayoff,
    ...options,
  }
}

function resolveRound(season: SeasonState, matchday: 1 | 2 | 3, playerHomeScore = 1, playerAwayScore = 0) {
  const roundFixtures = season.fixtures.filter((fixture) => fixture.matchday === matchday && !fixture.isPromotionPlayoff)
  const results = roundFixtures.map((fixture) => {
    const isPlayerFixture = fixture.homeClubId === 'player' || fixture.awayClubId === 'player'
    return isPlayerFixture ? result(fixture, fixture.homeClubId === 'player' ? playerHomeScore : playerAwayScore, fixture.homeClubId === 'player' ? playerAwayScore : playerHomeScore) : result(fixture, 0, 0)
  })
  return resolveMatchday(season, results, DIVISION_10_CONFIG, createSeededRandom(`playoff-${matchday}`))
}

describe('Division 10 season structure', () => {
  it('creates six fixtures across three matchdays with three appearances per club', () => {
    const clubIds = ['player', 'a', 'b', 'c']
    for (let homeOffset = 0; homeOffset < clubIds.length; homeOffset += 1) {
      const fixtures = createRoundRobinFixtures(clubIds, homeOffset)
      const appearances = new Map<string, number>()
      const homeGames = new Map<string, number>()
      for (const fixture of fixtures) {
        appearances.set(fixture.homeClubId, (appearances.get(fixture.homeClubId) ?? 0) + 1)
        appearances.set(fixture.awayClubId, (appearances.get(fixture.awayClubId) ?? 0) + 1)
        homeGames.set(fixture.homeClubId, (homeGames.get(fixture.homeClubId) ?? 0) + 1)
      }

      expect(fixtures).toHaveLength(6)
      expect(new Set(fixtures.map((fixture) => fixture.id)).size).toBe(6)
      expect(fixtures.every((fixture) => fixture.homeClubId !== fixture.awayClubId)).toBe(true)
      expect(new Set(fixtures.map((fixture) => fixture.matchday))).toEqual(new Set([1, 2, 3]))
      expect([...appearances.values()]).toEqual([3, 3, 3, 3])
      expect(new Set(fixtures.map((fixture) => [fixture.homeClubId, fixture.awayClubId].sort().join('-'))).size).toBe(6)
      expect([...homeGames.values()].sort()).toEqual([1, 1, 2, 2])
      for (const matchday of [1, 2, 3]) {
        const round = fixtures.filter((fixture) => fixture.matchday === matchday)
        expect(round).toHaveLength(2)
        expect(new Set(round.flatMap((fixture) => [fixture.homeClubId, fixture.awayClubId]))).toEqual(new Set(clubIds))
      }
    }
    expect(() => createRoundRobinFixtures(clubIds, 0.5)).toThrow(RangeError)
  })

  it('assigns a seed-stable home pattern and rotates which clubs receive two home fixtures', () => {
    const clubs = [club('player', true), club('a'), club('b'), club('c')]
    const first = createDivision10Season('home-pattern-one', clubs, DIVISION_10_CONFIG)
    const replay = createDivision10Season('home-pattern-one', clubs, DIVISION_10_CONFIG)
    const playerHomeCounts = new Set(Array.from({ length: 24 }, (_, index) => {
      const season = createDivision10Season(`home-pattern-${index}`, clubs, DIVISION_10_CONFIG)
      return season.fixtures.filter((fixture) => fixture.homeClubId === 'player').length
    }))

    expect(first.fixtures).toEqual(replay.fixtures)
    expect([1, 2]).toContain(first.fixtures.filter((fixture) => fixture.homeClubId === 'player').length)
    expect(playerHomeCounts).toEqual(new Set([1, 2]))
  })

  it('validates the four-club season and closes the two transfer windows into the right matchday', () => {
    expect(() => createDivision10Season('bad', [club('player', true)], DIVISION_10_CONFIG)).toThrow(RangeError)
    const season = createDivision10Season('division-10', [club('player', true), club('a'), club('b'), club('c')], DIVISION_10_CONFIG)
    expect(season.phase).toBe('season-start-market')
    expect(closeSeasonTransferWindow(season).phase).toBe('matchday-1')

    const first = resolveRound(closeSeasonTransferWindow(season), 1)!
    expect(first.season.phase).toBe('midseason-market')
    expect(first.playerReward).toEqual({ outcome: 'win', amount: DIVISION_10_CONFIG.matchRewardByOutcome.win })
    expect(first.season.clubs.player.funds).toBe(48 + DIVISION_10_CONFIG.matchRewardByOutcome.win)
    expect(closeSeasonTransferWindow(first.season)).toMatchObject({ phase: 'matchday-2', matchday: 2 })
  })

  it('awards match rewards immediately and promotion to a sole first-place club', () => {
    let season = closeSeasonTransferWindow(createDivision10Season('promotion-run', [club('player', true), club('a'), club('b'), club('c')], DIVISION_10_CONFIG))
    season = resolveRound(season, 1)!.season
    season = closeSeasonTransferWindow(season)
    season = resolveRound(season, 2)!.season
    season = resolveRound({ ...season, phase: 'matchday-3', matchday: 3 }, 3)!.season

    expect(season.phase).toBe('season-complete')
    expect(season.promotionWinnerClubId).toBe('player')
    expect(season.standings?.[0].clubId).toBe('player')
    expect(season.clubs.player.funds).toBe(48 + 3 * DIVISION_10_CONFIG.matchRewardByOutcome.win + DIVISION_10_CONFIG.promotionReward)
  })

  it('sends tied leaders to a seeded playoff and awards promotion only after its final', () => {
    let season = closeSeasonTransferWindow(createDivision10Season('draw-season', [club('player', true), club('a'), club('b'), club('c')], DIVISION_10_CONFIG))
    for (const matchday of [1, 2, 3] as const) {
      const round = season.fixtures.filter((fixture) => fixture.matchday === matchday)
      const resolution = resolveMatchday(season, round.map((fixture) => result(fixture, 0, 0)), DIVISION_10_CONFIG, createSeededRandom(`round-${matchday}`))!
      season = resolution.season
      if (matchday < 3) season = closeSeasonTransferWindow(season)
    }
    expect(season.phase).toBe('promotion-playoff')
    expect(season.promotionCandidateIds).toHaveLength(4)

    const firstPlayoff = season.promotionPlayoff!
    const firstResults = firstPlayoff.fixtures.map((fixture) => result(fixture, 1, 0))
    const semifinalState = resolvePromotionPlayoffRound(season, firstResults, DIVISION_10_CONFIG, createSeededRandom('next-playoff-round'))!
    expect(semifinalState.phase).toBe('promotion-playoff')
    expect(semifinalState.promotionPlayoff?.fixtures).toHaveLength(1)

    const finalFixture = semifinalState.promotionPlayoff!.fixtures[0]
    const winnerId = finalFixture.awayClubId
    const finalResult = result(finalFixture, 1, 1, { penaltyWinnerClubId: winnerId })
    const completed = resolvePromotionPlayoffRound(semifinalState, [finalResult], DIVISION_10_CONFIG, createSeededRandom('unused'))!
    expect(completed.phase).toBe('season-complete')
    expect(completed.promotionWinnerClubId).toBe(winnerId)
    const winnerMatchReward = winnerId === 'player' ? 3 * DIVISION_10_CONFIG.matchRewardByOutcome.draw : 0
    expect(completed.clubs[winnerId].funds).toBe(48 + winnerMatchReward + DIVISION_10_CONFIG.promotionReward)
    expect(completed.clubs.player.funds).toBe(48 + 3 * DIVISION_10_CONFIG.matchRewardByOutcome.draw + (winnerId === 'player' ? DIVISION_10_CONFIG.promotionReward : 0))
  })

  it('rejects incomplete matchday results', () => {
    const season = closeSeasonTransferWindow(createDivision10Season('incomplete', [club('player', true), club('a'), club('b'), club('c')], DIVISION_10_CONFIG))
    const oneFixture = season.fixtures.filter((fixture) => fixture.matchday === 1).slice(0, 1)
    expect(resolveMatchday(season, oneFixture.map((fixture) => result(fixture, 1, 0)), DIVISION_10_CONFIG, createSeededRandom('no-playoff'))).toBeNull()
  })
})
