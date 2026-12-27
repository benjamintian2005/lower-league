import type { CampaignSeed, DivisionConfig, Fixture, MatchResult, Matchday, RandomSource, SeasonClub, SeasonState } from './domain'
import { calculateStandings, playerClubOutcome, promotionCandidates } from './standings'
import { createSeededRandom, deriveSeed } from './random'

export interface MatchdayResolution {
  season: SeasonState
  playerReward: { outcome: 'win' | 'draw' | 'loss'; amount: number }
}

export function createRoundRobinFixtures(clubIds: readonly string[], homeOffset = 0): Fixture[] {
  if (clubIds.length !== 4 || new Set(clubIds).size !== 4) {
    throw new RangeError('A Division 10 round robin requires exactly four distinct clubs.')
  }
  if (!Number.isInteger(homeOffset)) throw new RangeError('Home offset must be an integer.')

  const normalizedOffset = ((homeOffset % clubIds.length) + clubIds.length) % clubIds.length
  const teams = clubIds.map((_, index) => clubIds[(index + normalizedOffset) % clubIds.length])
  const rounds: readonly (readonly (readonly [number, number])[])[] = [
    [[0, 3], [2, 1]],
    [[1, 0], [3, 2]],
    [[0, 2], [3, 1]],
  ]

  return rounds.flatMap((pairings, roundIndex) => pairings.map(([home, away], fixtureIndex) => {
    const matchday = (roundIndex + 1) as Matchday
    return { id: `md${matchday}-fixture-${fixtureIndex + 1}`, matchday, homeClubId: teams[home], awayClubId: teams[away], isPromotionPlayoff: false }
  }))
}

export function createDivision10Season(seed: CampaignSeed, clubs: readonly SeasonClub[], config: DivisionConfig): SeasonState {
  if (clubs.length !== config.clubsPerDivision || clubs.filter((club) => club.isPlayerClub).length !== 1) {
    throw new RangeError('A Division 10 season requires four clubs and exactly one player club.')
  }
  const clubIds = clubs.map((club) => club.id)
  if (new Set(clubIds).size !== clubIds.length) throw new RangeError('Season club ids must be unique.')

  return {
    seed,
    division: config.division,
    phase: 'season-start-market',
    matchday: 1,
    clubs: Object.fromEntries(clubs.map((club) => [club.id, club])),
    fixtures: createRoundRobinFixtures(
      clubIds,
      createSeededRandom(deriveSeed(seed, 'fixture-home-pattern')).integer(0, clubIds.length - 1),
    ),
    results: [],
  }
}

export function closeSeasonTransferWindow(season: SeasonState): SeasonState {
  if (season.phase === 'season-start-market') return { ...season, phase: 'matchday-1', market: undefined }
  if (season.phase === 'midseason-market') return { ...season, phase: 'matchday-2', market: undefined, matchday: 2 }
  return season
}

function makePlayoffRound(contenderClubIds: string[], round: number, random: RandomSource) {
  const shuffled = [...contenderClubIds]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = random.integer(0, index)
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  const byeClubIds = shuffled.length % 2 === 1 ? [shuffled.shift()!] : []
  const fixtures: Fixture[] = []
  for (let index = 0; index < shuffled.length; index += 2) {
    fixtures.push({
      id: `promotion-playoff-r${round}-g${index / 2 + 1}`,
      matchday: 3,
      homeClubId: shuffled[index],
      awayClubId: shuffled[index + 1],
      isPromotionPlayoff: true,
    })
  }
  return { round, contenderClubIds, byeClubIds, fixtures }
}

function awardPromotion(season: SeasonState, winnerClubId: string, config: DivisionConfig): SeasonState {
  const winner = season.clubs[winnerClubId]
  return {
    ...season,
    phase: 'season-complete',
    promotionWinnerClubId: winnerClubId,
    clubs: { ...season.clubs, [winnerClubId]: { ...winner, funds: winner.funds + config.promotionReward } },
  }
}

export function resolveMatchday(season: SeasonState, results: readonly MatchResult[], config: DivisionConfig, playoffRandom: RandomSource): MatchdayResolution | null {
  if (season.phase !== `matchday-${season.matchday}`) return null
  const expectedFixtures = season.fixtures.filter((fixture) => !fixture.isPromotionPlayoff && fixture.matchday === season.matchday)
  if (results.length !== expectedFixtures.length || results.some((result) => result.promotionPlayoff)) return null
  if (expectedFixtures.some((fixture) => !results.some((result) => result.fixtureId === fixture.id))) return null
  if (new Set(results.map((result) => result.fixtureId)).size !== results.length) return null

  const playerClub = Object.values(season.clubs).find((club) => club.isPlayerClub)
  if (!playerClub) return null
  const playerFixture = expectedFixtures.find((fixture) => fixture.homeClubId === playerClub.id || fixture.awayClubId === playerClub.id)
  const playerResult = playerFixture ? results.find((result) => result.fixtureId === playerFixture.id) : undefined
  if (!playerFixture || !playerResult) return null
  const outcome = playerClubOutcome(playerFixture, playerResult, playerClub.id)
  if (!outcome) return null
  const reward = config.matchRewardByOutcome[outcome]

  let next: SeasonState = {
    ...season,
    results: [...season.results, ...results],
    clubs: { ...season.clubs, [playerClub.id]: { ...playerClub, funds: playerClub.funds + reward } },
  }

  if (season.matchday === 1) {
    next = { ...next, phase: 'midseason-market' }
  } else if (season.matchday === 2) {
    next = { ...next, phase: 'matchday-3', matchday: 3 }
  } else {
    const standings = calculateStandings(Object.keys(next.clubs), next.fixtures, next.results, config)
    const candidates = promotionCandidates(standings)
    next = { ...next, standings, promotionCandidateIds: candidates }
    next = candidates.length === 1
      ? awardPromotion(next, candidates[0], config)
      : { ...next, phase: 'promotion-playoff', promotionPlayoff: makePlayoffRound(candidates, 1, playoffRandom) }
  }

  return { season: next, playerReward: { outcome, amount: reward } }
}

function playoffWinner(result: MatchResult): string | null {
  if (result.homeGoals > result.awayGoals) return result.homeBreakdown.clubId
  if (result.awayGoals > result.homeGoals) return result.awayBreakdown.clubId
  return result.penaltyWinnerClubId ?? null
}

export function resolvePromotionPlayoffRound(season: SeasonState, results: readonly MatchResult[], config: DivisionConfig, random: RandomSource): SeasonState | null {
  const playoff = season.promotionPlayoff
  if (season.phase !== 'promotion-playoff' || !playoff || results.length !== playoff.fixtures.length) return null
  if (results.some((result) => !result.promotionPlayoff)) return null

  const winners: string[] = [...playoff.byeClubIds]
  for (const fixture of playoff.fixtures) {
    const result = results.find((entry) => entry.fixtureId === fixture.id)
    if (!result) return null
    const winnerId = playoffWinner(result)
    if (!winnerId || (winnerId !== fixture.homeClubId && winnerId !== fixture.awayClubId)) return null
    winners.push(winnerId)
  }

  const updated = { ...season, results: [...season.results, ...results] }
  if (winners.length === 1) return awardPromotion(updated, winners[0], config)

  return {
    ...updated,
    promotionPlayoff: makePlayoffRound(winners, playoff.round + 1, random),
  }
}
