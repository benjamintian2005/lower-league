import type { Fixture, MatchResult, StandingsRow } from './domain'
import type { DivisionConfig } from './domain'

export function calculateStandings(
  clubIds: readonly string[],
  fixtures: readonly Fixture[],
  results: readonly MatchResult[],
  config: Pick<DivisionConfig, 'pointsForWin' | 'pointsForDraw'>,
): StandingsRow[] {
  const rows = new Map<string, StandingsRow>(clubIds.map((clubId) => [clubId, {
    clubId, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0,
  }]))
  const resultByFixture = new Map(results.filter((result) => !result.promotionPlayoff).map((result) => [result.fixtureId, result]))

  for (const fixture of fixtures.filter((entry) => !entry.isPromotionPlayoff)) {
    const result = resultByFixture.get(fixture.id)
    if (!result) continue
    const home = rows.get(fixture.homeClubId)
    const away = rows.get(fixture.awayClubId)
    if (!home || !away) continue

    home.played += 1
    away.played += 1
    home.goalsFor += result.homeGoals
    home.goalsAgainst += result.awayGoals
    away.goalsFor += result.awayGoals
    away.goalsAgainst += result.homeGoals

    if (result.homeGoals > result.awayGoals) {
      home.wins += 1
      away.losses += 1
      home.points += config.pointsForWin
    } else if (result.homeGoals < result.awayGoals) {
      away.wins += 1
      home.losses += 1
      away.points += config.pointsForWin
    } else {
      home.draws += 1
      away.draws += 1
      home.points += config.pointsForDraw
      away.points += config.pointsForDraw
    }
  }

  for (const row of rows.values()) row.goalDifference = row.goalsFor - row.goalsAgainst
  return [...rows.values()].sort((left, right) =>
    right.points - left.points
    || right.goalDifference - left.goalDifference
    || right.goalsFor - left.goalsFor
    || left.clubId.localeCompare(right.clubId),
  )
}

function sameRank(left: StandingsRow, right: StandingsRow): boolean {
  return left.points === right.points && left.goalDifference === right.goalDifference && left.goalsFor === right.goalsFor
}

export function promotionCandidates(standings: readonly StandingsRow[]): string[] {
  if (standings.length === 0) return []
  const leader = standings[0]
  return standings.filter((row) => sameRank(row, leader)).map((row) => row.clubId)
}

export function playerClubOutcome(fixture: Fixture, result: MatchResult, playerClubId: string): 'win' | 'draw' | 'loss' | null {
  if (fixture.homeClubId !== playerClubId && fixture.awayClubId !== playerClubId) return null
  const playerGoals = fixture.homeClubId === playerClubId ? result.homeGoals : result.awayGoals
  const rivalGoals = fixture.homeClubId === playerClubId ? result.awayGoals : result.homeGoals
  return playerGoals > rivalGoals ? 'win' : playerGoals < rivalGoals ? 'loss' : 'draw'
}
