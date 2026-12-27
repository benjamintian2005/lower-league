import type { CampaignReport } from '../game/campaign'
import type { MatchFactor, SeasonClub } from '../game/domain'

interface MatchdayOverlayProps {
  report: CampaignReport
  clubs: Record<string, SeasonClub>
  onClose: () => void
}

function FactorList({ factors }: { factors: MatchFactor[] }) {
  return <ul className="match-factor-list">{factors.map((factor) => <li key={factor.kind}><strong>{factor.label}</strong><span>{factor.explanation}</span></li>)}</ul>
}

export default function MatchdayOverlay({ report, clubs, onClose }: MatchdayOverlayProps) {
  const playerGame = report.playerGame
  const playerClub = Object.values(clubs).find((club) => club.isPlayerClub)
  const playerClubId = playerClub?.id
  const ownFixture = playerGame?.fixture
  const ownResult = playerGame?.result
  const homeName = ownFixture ? clubs[ownFixture.homeClubId]?.name ?? ownFixture.homeClubId : ''
  const awayName = ownFixture ? clubs[ownFixture.awayClubId]?.name ?? ownFixture.awayClubId : ''
  const playerGoals = ownFixture && ownResult ? ownFixture.homeClubId === playerClubId ? ownResult.homeGoals : ownResult.awayGoals : 0
  const opponentGoals = ownFixture && ownResult ? ownFixture.homeClubId === playerClubId ? ownResult.awayGoals : ownResult.homeGoals : 0
  const playerWon = ownFixture && ownResult && (playerGoals > opponentGoals || ownResult.penaltyWinnerClubId === playerClubId)
  const playerDrew = ownFixture && ownResult && playerGoals === opponentGoals && !ownResult.penaltyWinnerClubId
  const playerOutcome = playerWon ? 'WIN' : playerDrew ? 'DRAW' : 'LOSS'
  const promotedClub = report.promotionWinnerClubId ? clubs[report.promotionWinnerClubId] : undefined
  const headline = promotedClub?.isPlayerClub ? 'Promotion secured.' : report.kind === 'promotion-playoff' ? 'Playoff result.' : `Matchday ${ownFixture?.matchday ?? ''} complete.`

  return (
    <div className="overlay-backdrop" role="presentation">
      <section className="matchday-modal match-report-modal" role="dialog" aria-modal="true" aria-labelledby="matchday-title">
        <span className="eyebrow">DIVISION 10 <span>•</span> {report.label.toUpperCase()}</span>
        <span className="matchday-mark" aria-hidden="true">{promotedClub?.isPlayerClub ? '↑' : '✦'}</span>
        <p className="matchday-kicker">{promotedClub?.isPlayerClub ? report.kind === 'promotion-playoff' ? 'PLAYOFF WINNER' : 'AUTOMATIC PROMOTION' : report.kind === 'promotion-playoff' ? 'PLAYOFF ROUND' : report.label.toUpperCase()}</p>
        <h2 id="matchday-title">{headline}</h2>
        {ownFixture && ownResult ? (
          <>
            <div className="result-scoreboard" aria-label={`${homeName} ${ownResult.homeGoals}, ${awayName} ${ownResult.awayGoals}`}>
              <span className={ownFixture.homeClubId === playerClubId ? 'player-team' : ''}>{homeName}</span>
              <strong>{ownResult.homeGoals}<i>–</i>{ownResult.awayGoals}</strong>
              <span className={ownFixture.awayClubId === playerClubId ? 'player-team' : ''}>{awayName}</span>
              <em>{playerOutcome}{ownResult.penaltyWinnerClubId ? ` · ${clubs[ownResult.penaltyWinnerClubId]?.name} win on penalties` : ''}</em>
            </div>
            {report.playerReward && <div className="match-reward"><span>CLUB MATCH REWARD</span><strong>+£{report.playerReward.amount}k</strong><small>Credited immediately · {report.playerReward.outcome}</small></div>}
            <details className="match-explanation" open>
              <summary>WHY THE MATCH PLAYED OUT THIS WAY</summary>
              <div className="match-explanation-columns"><div><strong>{homeName}</strong><FactorList factors={ownResult.homeBreakdown.factors} /></div><div><strong>{awayName}</strong><FactorList factors={ownResult.awayBreakdown.factors} /></div></div>
            </details>
          </>
        ) : <div className="player-bye"><strong>{report.playerBye ? 'BYE TO THE NEXT ROUND' : 'NO PLAYER FIXTURE'}</strong><p>{report.playerBye ? 'You advance without playing this playoff round.' : 'The rival fixture is below.'}</p></div>}

        {report.rivalGames.length > 0 && <section className="rival-results" aria-label="Other fixture results"><span className="eyebrow">AROUND THE DIVISION</span>{report.rivalGames.map(({ fixture, result }) => <div className="rival-result" key={fixture.id}><span>{clubs[fixture.homeClubId]?.name ?? fixture.homeClubId}</span><strong>{result.homeGoals} – {result.awayGoals}</strong><span>{clubs[fixture.awayClubId]?.name ?? fixture.awayClubId}</span>{result.penaltyWinnerClubId && <small>{clubs[result.penaltyWinnerClubId]?.name} on pens</small>}</div>)}</section>}

        {report.standings && <section className="standings-block"><span className="eyebrow">DIVISION 10 TABLE</span><div className="standings-head"><span>CLUB</span><span>P</span><span>GD</span><span>GF</span><span>PTS</span></div>{report.standings.map((row, index) => <div className={`standings-row ${row.clubId === playerClubId ? 'standings-player' : ''}`} key={row.clubId}><strong>{index + 1}. {clubs[row.clubId]?.name ?? row.clubId}</strong><span>{row.played}</span><span>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</span><span>{row.goalsFor}</span><b>{row.points}</b></div>)}</section>}
        {promotedClub && <p className={`promotion-message ${promotedClub.isPlayerClub ? 'promotion-success' : ''}`}>{promotedClub.isPlayerClub ? 'Your club has earned promotion.' : `${promotedClub.name} earns promotion.`}</p>}
        <button className="button button-primary matchday-return" type="button" onClick={onClose}>{report.kind === 'matchday' && report.label === 'Matchday 1' ? 'OPEN MIDSEASON WINDOW' : 'BACK TO SQUAD'} <span>↗</span></button>
      </section>
    </div>
  )
}
