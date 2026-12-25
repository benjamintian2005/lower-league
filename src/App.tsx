import { useMemo, useState } from 'react'
import FootballPitch from './components/FootballPitch'
import MatchdayOverlay from './components/MatchdayOverlay'
import PlayerCard from './components/PlayerCard'
import PlayerInspector from './components/PlayerInspector'
import SynergyTracker from './components/SynergyTracker'
import TransferMarket from './components/TransferMarket'
import { INITIAL_FUNDS, STARTERS, STARTING_LINEUP, TRANSFER_MARKET } from './data/players'
import type { LineupSlot, Player } from './types/game'

const EMPTY_BENCH = [null, null, null] as const

export default function App() {
  const [lineup, setLineup] = useState<LineupSlot[]>(STARTING_LINEUP)
  const [roster, setRoster] = useState<Record<string, Player>>(() => Object.fromEntries([...STARTERS, ...TRANSFER_MARKET].map((player) => [player.id, player])))
  const [bench, setBench] = useState<(string | null)[]>([...EMPTY_BENCH])
  const [funds, setFunds] = useState(INITIAL_FUNDS)
  const [offers, setOffers] = useState<Player[]>(TRANSFER_MARKET)
  const [marketOpen, setMarketOpen] = useState(false)
  const [inspectedPlayerId, setInspectedPlayerId] = useState(STARTING_LINEUP[0].playerId)
  const [selectedBenchPlayerId, setSelectedBenchPlayerId] = useState<string | null>(null)
  const [matchday, setMatchday] = useState(1)
  const [matchdayOpen, setMatchdayOpen] = useState(false)

  const startingPlayers = useMemo(() => lineup.map((slot) => roster[slot.playerId]), [lineup, roster])
  const inspectedPlayer = roster[inspectedPlayerId] ?? startingPlayers[0]
  const usedBenchSlots = bench.filter(Boolean).length
  const openBenchSlots = bench.length - usedBenchSlots

  function selectBenchPlayer(playerId: string) {
    setSelectedBenchPlayerId((current) => current === playerId ? null : playerId)
    setInspectedPlayerId(playerId)
  }

  function selectLineupSlot(slot: LineupSlot) {
    if (selectedBenchPlayerId) {
      const outgoingPlayerId = slot.playerId
      setLineup((current) => current.map((entry) => entry.id === slot.id ? { ...entry, playerId: selectedBenchPlayerId } : entry))
      setBench((current) => current.map((playerId) => playerId === selectedBenchPlayerId ? outgoingPlayerId : playerId))
      setInspectedPlayerId(selectedBenchPlayerId)
      setSelectedBenchPlayerId(null)
      return
    }
    setInspectedPlayerId(slot.playerId)
  }

  function buyPlayer(player: Player) {
    if (funds < (player.price ?? 0) || openBenchSlots === 0) return
    setRoster((current) => ({ ...current, [player.id]: player }))
    setBench((current) => {
      const emptyIndex = current.findIndex((playerId) => playerId === null)
      return current.map((playerId, index) => index === emptyIndex ? player.id : playerId)
    })
    setFunds((current) => current - (player.price ?? 0))
    setOffers((current) => current.filter((offer) => offer.id !== player.id))
    setInspectedPlayerId(player.id)
    setSelectedBenchPlayerId(null)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a href="#home" className="brand-lockup" aria-label="Lower League home">
          <span className="club-crest"><i>LL</i><b>✦</b></span>
          <span className="brand-copy"><strong>LOWER<span>LEAGUE</span></strong><small>BUILD YOUR WAY UP</small></span>
        </a>
        <div className="club-context"><span className="context-dot" /><span>LOWER LEAGUE FC</span><i>/</i><strong>DIVISION 10</strong></div>
        <div className="topbar-right">
          <div className="funds-chip"><span className="coin-mark">£</span><span><small>CLUB FUNDS</small><strong aria-label={`£${funds}k available`}>{funds}<i>k</i></strong></span></div>
          <button className="button button-quiet market-trigger" type="button" onClick={() => setMarketOpen(true)}><span>✦</span> TRANSFER WINDOW <i className="live-dot" /></button>
        </div>
      </header>

      <main id="home" className="main-layout">
        <div className="page-intro">
          <div><p className="eyebrow page-kicker">YOUR CLUBHOUSE <span>•</span> SEASON 01</p><h1>Build the <em>eleven.</em></h1><p className="page-deck">Every place on this pitch is a decision. Make yours count.</p></div>
          <div className="phase-stamp"><span className="stamp-index">01</span><span><small>TRANSFER WINDOW</small><strong>OPEN NOW</strong></span><i>↘</i></div>
        </div>

        <div className="club-grid">
          <aside className="left-column">
            <section className="manager-card panel" aria-labelledby="manager-title">
              <div className="manager-card-top"><span className="eyebrow">TOUCHLINE</span><span className="manager-badge">HEAD COACH</span></div>
              <div className="manager-main">
                <span className="manager-portrait" aria-hidden="true"><span>AN</span><i /></span>
                <div><h2 id="manager-title">Ari Navarro</h2><p>Patient transitions</p></div>
              </div>
              <div className="manager-meta"><div><small>PREFERRED SHAPE</small><strong>5 — 3 — 2</strong></div><div><small>SPECIALTY</small><strong>Build-up <span>↗</span></strong></div></div>
              <p className="manager-note">Amplifies composed combinations. The right player can shine under any coach.</p>
            </section>
            <SynergyTracker players={startingPlayers} />
          </aside>

          <div className="center-column">
            <FootballPitch lineup={lineup} players={roster} selectedBenchPlayerId={selectedBenchPlayerId} inspectedPlayerId={inspectedPlayerId} onSelectSlot={selectLineupSlot} />
            <section className="bench-section" aria-labelledby="bench-title">
              <div className="bench-heading"><div><span className="eyebrow">SQUAD DEPTH</span><h2 id="bench-title">Substitutes <span>{usedBenchSlots} / 3</span></h2></div><span className="bench-tip">{selectedBenchPlayerId ? 'NOW PICK A STARTER ↑' : 'SELECT TO MAKE A CHANGE'}</span></div>
              <div className="bench-list">
                {bench.map((playerId, index) => playerId ? (
                  <PlayerCard key={playerId} player={roster[playerId]} selected={selectedBenchPlayerId === playerId} onClick={() => selectBenchPlayer(playerId)} className="bench-card" actionLabel={`Select bench player ${roster[playerId].name} to swap`} />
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
          <div className="bottom-status"><span className="status-led" /><span><small>SQUAD STATUS</small><strong>11 STARTERS <i>·</i> {usedBenchSlots} SUBS <i>·</i> {funds}K AVAILABLE</strong></span></div>
          <span className="save-status">LOCAL SESSION <i>•</i> UNSAVED</span>
          <button className="button button-primary next-phase-button" type="button" onClick={() => setMatchdayOpen(true)}>PROCEED TO MATCHDAY <span>↗</span></button>
        </footer>
      </main>

      <div className="background-grid" aria-hidden="true" />
      {marketOpen && <TransferMarket offers={offers} funds={funds} openBenchSlots={openBenchSlots} onBuy={buyPlayer} onClose={() => setMarketOpen(false)} />}
      {matchdayOpen && <MatchdayOverlay matchday={matchday} onClose={() => { setMatchdayOpen(false); setMatchday((current) => current + 1) }} />}
    </div>
  )
}
