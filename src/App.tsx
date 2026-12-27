import { useMemo, useState } from 'react'
import FootballPitch from './components/FootballPitch'
import MatchdayOverlay from './components/MatchdayOverlay'
import PlayerCard from './components/PlayerCard'
import PlayerInspector from './components/PlayerInspector'
import SynergyTracker from './components/SynergyTracker'
import TransferMarket from './components/TransferMarket'
import { MARKET_CONFIG } from './game/config'
import {
  buySeasonMarketPlayer,
  closeMarketAndAdvance,
  createInitialCampaign,
  findPlayerClub,
  rerollSeasonMarket,
  sellSeasonBenchPlayer,
  simulatePromotionRound,
  simulateSeasonMatchday,
} from './game/campaign'
import { SYNERGY_RECIPES } from './game/synergies'
import type { CampaignReport } from './game/campaign'
import type { SeasonState } from './game/domain'
import type { LineupSlot } from './types/game'

const CAMPAIGN_SEED = 'lower-league-demo-season-01'

function marketErrorMessage(error: string) {
  const messages: Record<string, string> = {
    'offer-not-found': 'That offer is no longer on the board.',
    'player-already-owned': 'That player is already in your squad.',
    'bench-full': 'All three substitute slots are occupied.',
    'insufficient-funds': 'Your club does not have enough funds for that action.',
    'reroll-limit-reached': 'There are no rerolls left in this window.',
    'market-pool-exhausted': 'The scouting pool cannot generate another board.',
    'player-not-on-bench': 'Only a substitute can be sold.',
    'player-price-missing': 'There is no configured sale value for that player.',
    'market-closed': 'The transfer window is closed.',
  }
  return messages[error] ?? 'That market action could not be completed.'
}

function updatePlayerClub(season: SeasonState, updater: (club: NonNullable<ReturnType<typeof findPlayerClub>>) => NonNullable<ReturnType<typeof findPlayerClub>>) {
  const club = findPlayerClub(season)
  if (!club) return season
  return { ...season, clubs: { ...season.clubs, [club.id]: updater(club) } }
}

export default function App() {
  const [season, setSeason] = useState(() => createInitialCampaign(CAMPAIGN_SEED))
  const [report, setReport] = useState<CampaignReport | null>(null)
  const [marketNotice, setMarketNotice] = useState<string | undefined>()
  const [inspectedPlayerId, setInspectedPlayerId] = useState('ivo-markovic')
  const [selectedBenchPlayerId, setSelectedBenchPlayerId] = useState<string | null>(null)

  const club = findPlayerClub(season)!
  const startingPlayers = useMemo(() => club.squad.lineup.map((slot) => club.roster[slot.playerId]).filter(Boolean), [club])
  const benchPlayers = useMemo(() => club.squad.benchPlayerIds.map((playerId) => club.roster[playerId]).filter(Boolean), [club])
  const inspectedPlayer = club.roster[inspectedPlayerId] ?? startingPlayers[0]
  const usedBenchSlots = club.squad.benchPlayerIds.length
  const openBenchSlots = 3 - usedBenchSlots
  const managerRecipe = SYNERGY_RECIPES.find((recipe) => recipe.id === club.manager.specialtySynergyId)
  const market = season.market

  function selectBenchPlayer(playerId: string) {
    setSelectedBenchPlayerId((current) => current === playerId ? null : playerId)
    setInspectedPlayerId(playerId)
  }

  function selectLineupSlot(slot: LineupSlot) {
    if (selectedBenchPlayerId) {
      const incomingPlayer = club.roster[selectedBenchPlayerId]
      const outgoingPlayerId = slot.playerId
      setSeason((current) => updatePlayerClub(current, (playerClub) => ({
        ...playerClub,
        squad: {
          ...playerClub.squad,
          lineup: playerClub.squad.lineup.map((entry) => entry.id === slot.id ? { ...entry, position: incomingPlayer.position, playerId: selectedBenchPlayerId } : entry),
          benchPlayerIds: playerClub.squad.benchPlayerIds.map((playerId) => playerId === selectedBenchPlayerId ? outgoingPlayerId : playerId),
        },
      })))
      setInspectedPlayerId(selectedBenchPlayerId)
      setSelectedBenchPlayerId(null)
      return
    }
    setInspectedPlayerId(slot.playerId)
  }

  function buyPlayer(playerId: string) {
    const result = buySeasonMarketPlayer(season, playerId)
    if (!result.ok) {
      setMarketNotice(marketErrorMessage(result.error))
      return
    }
    setSeason(result.season)
    setInspectedPlayerId(playerId)
    setMarketNotice(undefined)
    setSelectedBenchPlayerId(null)
  }

  function sellPlayer(playerId: string) {
    const result = sellSeasonBenchPlayer(season, playerId)
    if (!result.ok) {
      setMarketNotice(marketErrorMessage(result.error))
      return
    }
    setSeason(result.season)
    setInspectedPlayerId(result.season.clubs[club.id].squad.lineup[0].playerId)
    setSelectedBenchPlayerId(null)
    setMarketNotice(undefined)
  }

  function rerollMarket() {
    const result = rerollSeasonMarket(season)
    if (!result.ok) {
      setMarketNotice(marketErrorMessage(result.error))
      return
    }
    setSeason(result.season)
    setMarketNotice(undefined)
  }

  function closeMarket() {
    setSeason((current) => closeMarketAndAdvance(current))
    setMarketNotice(undefined)
    setSelectedBenchPlayerId(null)
  }

  function simulateNextPhase() {
    const result = season.phase.startsWith('matchday-')
      ? simulateSeasonMatchday(season)
      : season.phase === 'promotion-playoff'
        ? simulatePromotionRound(season)
        : null
    if (!result?.ok) return
    setSeason(result.season)
    setReport(result.report)
    setSelectedBenchPlayerId(null)
  }

  function closeReport() {
    setReport(null)
    setSelectedBenchPlayerId(null)
  }

  const phaseLabel = market
    ? market.kind === 'season-start' ? 'TRANSFER WINDOW / OPEN NOW' : 'MIDSEASON WINDOW / OPEN NOW'
    : season.phase === 'season-complete' ? 'DIVISION 10 / COMPLETE'
      : season.phase === 'promotion-playoff' ? `PROMOTION PLAYOFF / ROUND ${season.promotionPlayoff?.round ?? 1}`
        : `MATCHDAY ${season.matchday} / READY`
  const actionLabel = market
    ? 'TRANSFER WINDOW OPEN'
    : season.phase.startsWith('matchday-')
      ? `SIMULATE MATCHDAY ${season.matchday}`
      : season.phase === 'promotion-playoff'
        ? 'SIMULATE PROMOTION PLAYOFF'
        : 'SEASON COMPLETE'
  const saleValues = Object.fromEntries(Object.entries(MARKET_CONFIG.priceByPlayerId).map(([id, price]) => [id, Math.floor(price * MARKET_CONFIG.sellValueMultiplier)]))

  return (
    <div className="app-shell">
      <header className="topbar">
        <a href="#home" className="brand-lockup" aria-label="Lower League home">
          <span className="club-crest"><i>LL</i><b>✦</b></span>
          <span className="brand-copy"><strong>LOWER<span>LEAGUE</span></strong><small>BUILD YOUR WAY UP</small></span>
        </a>
        <div className="club-context"><span className="context-dot" /><span>{club.name.toUpperCase()}</span><i>/</i><strong>DIVISION {season.division}</strong></div>
        <div className="topbar-right">
          <div className="funds-chip"><span className="coin-mark">£</span><span><small>CLUB FUNDS</small><strong aria-label={`£${club.funds}k available`}>{club.funds}<i>k</i></strong></span></div>
          {market && !report && <span className="window-status"><i className="live-dot" /> WINDOW OPEN</span>}
        </div>
      </header>

      <main id="home" className="main-layout">
        <div className="page-intro">
          <div><p className="eyebrow page-kicker">YOUR CLUBHOUSE <span>•</span> SEASON 01</p><h1>Build the <em>eleven.</em></h1><p className="page-deck">Every place on this pitch is a decision. Make yours count.</p></div>
          <div className="phase-stamp"><span className="stamp-index">{season.phase === 'season-complete' ? '✓' : String(season.matchday).padStart(2, '0')}</span><span><small>CAMPAIGN PHASE</small><strong>{phaseLabel}</strong></span><i>{market ? '↘' : '↗'}</i></div>
        </div>

        <div className="club-grid">
          <aside className="left-column">
            <section className="manager-card panel" aria-labelledby="manager-title">
              <div className="manager-card-top"><span className="eyebrow">TOUCHLINE</span><span className="manager-badge">HEAD COACH</span></div>
              <div className="manager-main">
                <span className="manager-portrait" aria-hidden="true"><span>{club.manager.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><i /></span>
                <div><h2 id="manager-title">{club.manager.name}</h2><p>{club.manager.philosophy}</p></div>
              </div>
              <div className="manager-meta"><div><small>PREFERRED SHAPE</small><strong>5 — 3 — 2</strong></div><div><small>SPECIALTY</small><strong>{managerRecipe?.name ?? 'Flexible'} <span>↗</span></strong></div></div>
              <p className="manager-note">Amplifies {managerRecipe?.name ?? 'the combinations you build'}. The right player can shine under any coach.</p>
            </section>
            <SynergyTracker players={startingPlayers} bench={benchPlayers} />
          </aside>

          <div className="center-column">
            <FootballPitch lineup={club.squad.lineup} players={club.roster} selectedBenchPlayerId={selectedBenchPlayerId} inspectedPlayerId={inspectedPlayer.id} onSelectSlot={selectLineupSlot} />
            <section className="bench-section" aria-labelledby="bench-title">
              <div className="bench-heading"><div><span className="eyebrow">SQUAD DEPTH</span><h2 id="bench-title">Substitutes <span>{usedBenchSlots} / 3</span></h2></div><span className="bench-tip">{selectedBenchPlayerId ? 'NOW PICK A STARTER ↑' : 'SELECT TO MAKE A CHANGE'}</span></div>
              <div className="bench-list">
                {Array.from({ length: 3 }, (_, index) => club.squad.benchPlayerIds[index]).map((playerId, index) => playerId ? (
                  <PlayerCard key={playerId} player={club.roster[playerId]} selected={selectedBenchPlayerId === playerId} onClick={() => selectBenchPlayer(playerId)} className="bench-card" actionLabel={`Select bench player ${club.roster[playerId].name} to swap`} />
                ) : (
                  <div className="empty-bench-slot" key={`empty-${index}`}><span className="empty-slot-plus">+</span><span>EMPTY SLOT</span><small>Window signing</small></div>
                ))}
              </div>
            </section>
          </div>

          <aside className="right-column">
            <PlayerInspector player={inspectedPlayer} />
            <section className="club-note panel"><span className="note-spark">✳</span><p><strong>Good sides have a shape.</strong> Great ones make it their own. Build around the players you find.</p><span className="note-index">LL / 001</span></section>
          </aside>
        </div>

        <footer className="bottom-bar">
          <div className="bottom-status"><span className="status-led" /><span><small>SQUAD STATUS</small><strong>11 STARTERS <i>·</i> {usedBenchSlots} SUBS <i>·</i> {club.funds}K AVAILABLE</strong></span></div>
          <span className="save-status">LOCAL SEASON <i>•</i> SEEDED</span>
          <button className="button button-primary next-phase-button" type="button" onClick={simulateNextPhase} disabled={Boolean(market || report) || season.phase === 'season-complete'}>{actionLabel} <span>↗</span></button>
        </footer>
      </main>

      <div className="background-grid" aria-hidden="true" />
      {market && !report && <TransferMarket market={market} club={club} openBenchSlots={openBenchSlots} rerollLimit={MARKET_CONFIG.rerollLimit} rerollCost={MARKET_CONFIG.rerollCost} saleValues={saleValues} starters={startingPlayers} notice={marketNotice} onBuy={buyPlayer} onSell={sellPlayer} onReroll={rerollMarket} onClose={closeMarket} />}
      {report && <MatchdayOverlay report={report} clubs={season.clubs} onClose={closeReport} />}
    </div>
  )
}
