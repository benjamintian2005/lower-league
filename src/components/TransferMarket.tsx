import type { Player } from '../types/game'
import PlayerPortrait from './PlayerPortrait'

interface TransferMarketProps {
  offers: Player[]
  funds: number
  openBenchSlots: number
  onBuy: (player: Player) => void
  onClose: () => void
}

export default function TransferMarket({ offers, funds, openBenchSlots, onBuy, onClose }: TransferMarketProps) {
  return (
    <div className="overlay-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="market-modal" role="dialog" aria-modal="true" aria-labelledby="market-title">
        <header className="market-header">
          <div><span className="eyebrow">TRANSFER WINDOW <span>•</span> OPEN</span><h2 id="market-title">The market</h2><p>Four names on the board. Bring one into your squad.</p></div>
          <button className="icon-button close-button" type="button" aria-label="Close transfer market" onClick={onClose}>×</button>
        </header>
        <div className="market-strip"><span><i className="market-dot" /> SCOUT REPORT / LOCAL CIRCUIT</span><span>BENCH SLOTS <strong>{openBenchSlots}</strong></span></div>
        <div className="offer-grid">
          {offers.length > 0 ? offers.map((player, index) => {
            const canBuy = funds >= (player.price ?? 0) && openBenchSlots > 0
            return (
              <article className={`offer-card rarity-border-${player.rarity.toLowerCase()}`} key={player.id}>
                <span className="offer-index">0{index + 1} / SCOUTED</span>
                <PlayerPortrait name={player.name} rarity={player.rarity} size="large" />
                <span className={`rarity-pill rarity-text-${player.rarity.toLowerCase()}`}>{player.rarity}</span>
                <h3>{player.name}</h3>
                <span className="offer-position">{player.position}{player.secondaryPosition ? ` / ${player.secondaryPosition}` : ''} <span>·</span> AGE {player.age}</span>
                <span className="offer-role">{player.role}</span>
                <div className="offer-bottom"><span><strong>{player.overall}</strong><small> OVR</small></span><span className="offer-price">£{player.price}k</span></div>
                <button className="button button-buy" type="button" onClick={() => onBuy(player)} disabled={!canBuy} aria-label={`Sign ${player.name} for £${player.price}k`}>
                  {openBenchSlots === 0 ? 'SQUAD FULL' : funds < (player.price ?? 0) ? 'NOT ENOUGH FUNDS' : 'SIGN PLAYER'}
                </button>
              </article>
            )
          }) : <div className="market-empty"><span>✦</span><h3>Board cleared</h3><p>There are no more players listed in this window.</p></div>}
        </div>
        <footer className="market-footer"><span>MOCK MARKET <i>•</i> PRICES ARE PROVISIONAL</span><span>AVAILABLE FUNDS <strong>£{funds}k</strong></span></footer>
      </section>
    </div>
  )
}
