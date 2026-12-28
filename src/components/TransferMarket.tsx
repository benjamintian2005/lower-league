import type { Player } from '../types/game'
import type { SeasonClub, TransferMarketState } from '../game/domain'
import { projectSynergies } from '../game/synergies'
import PlayerPortrait from './PlayerPortrait'

interface TransferMarketProps {
  market: TransferMarketState
  club: SeasonClub
  openBenchSlots: number
  rerollLimit: number
  rerollCost: number
  saleValues: Record<string, number>
  /** The current starting XI, so each offer can show what it would unlock. */
  starters: Player[]
  notice?: string
  onBuy: (playerId: string) => void
  onSell: (playerId: string) => void
  onReroll: () => void
  onClose: () => void
}

/**
 * What this signing would do to the team's recipes if it were fielded. A
 * signing lands on the bench and changes nothing until it is swapped into the
 * XI, so the copy has to say "if you field them" rather than promise a change.
 */
function ChemistryHint({ starters, player }: { starters: Player[]; player: Player }) {
  const projections = projectSynergies(starters, player).filter((entry) => entry.improves)
  if (projections.length === 0) return <span className="offer-chem offer-chem-none">No recipe change</span>

  const completed = projections.filter((entry) => entry.to === 'Activated')
  const advanced = projections.filter((entry) => entry.to !== 'Activated')

  return (
    <span className={`offer-chem ${completed.length > 0 ? 'offer-chem-complete' : 'offer-chem-advance'}`}>
      {completed.length > 0 && <strong>Completes {completed.map((entry) => entry.recipe.name).join(' + ')}</strong>}
      {advanced.length > 0 && <em>Advances {advanced.map((entry) => entry.recipe.name).join(' + ')}</em>}
      <small>if you field them</small>
    </span>
  )
}

export default function TransferMarket({ market, club, openBenchSlots, rerollLimit, rerollCost, saleValues, starters, notice, onBuy, onSell, onReroll, onClose }: TransferMarketProps) {
  const windowName = market.kind === 'season-start' ? 'SEASON START' : 'MIDSEASON'
  return (
    <div className="overlay-backdrop" role="presentation">
      <section className="market-modal" role="dialog" aria-modal="true" aria-labelledby="market-title">
        <header className="market-header">
          <div><span className="eyebrow">TRANSFER WINDOW <span>•</span> {windowName}</span><h2 id="market-title">The market</h2><p>Scout, sign, or move a bench player on before the next matchday.</p></div>
          <button className="icon-button close-button" type="button" aria-label="Close transfer market and continue" onClick={onClose}>×</button>
        </header>
        <div className="market-strip"><span><i className="market-dot" /> SCOUT REPORT / LOCAL CIRCUIT</span><span>BENCH SLOTS <strong>{openBenchSlots}</strong></span><span>REROLLS <strong>{market.rerollIndex} / {rerollLimit}</strong></span></div>
        {notice && <p className="market-notice" role="status">{notice}</p>}
        <div className="offer-grid">
          {market.offers.length > 0 ? market.offers.map((offer, index) => {
            const player = offer.player
            const canBuy = club.funds >= offer.price && openBenchSlots > 0
            return (
              <article className={`offer-card rarity-border-${player.rarity.toLowerCase()}`} key={player.id}>
                <span className="offer-index">0{index + 1} / SCOUTED</span>
                <PlayerPortrait name={player.name} rarity={player.rarity} size="large" />
                <span className={`rarity-pill rarity-text-${player.rarity.toLowerCase()}`}>{player.rarity}</span>
                <h3>{player.name}</h3>
                <span className="offer-position">{player.position}{player.secondaryPosition ? ` / ${player.secondaryPosition}` : ''} <span>·</span> AGE {player.age}</span>
                <span className="offer-role">{player.role}</span>
                <ChemistryHint starters={starters} player={player} />
                <div className="offer-bottom"><span><strong>{player.overall}</strong><small> OVR</small></span><span className="offer-price">£{offer.price}k</span></div>
                <button className="button button-buy" type="button" onClick={() => onBuy(player.id)} disabled={!canBuy} aria-label={`Sign ${player.name} for £${offer.price}k`}>
                  {openBenchSlots === 0 ? 'SQUAD FULL' : club.funds < offer.price ? 'NOT ENOUGH FUNDS' : 'SIGN PLAYER'}
                </button>
              </article>
            )
          }) : <div className="market-empty"><span>✦</span><h3>Board cleared</h3><p>Reroll the board to see another group of players.</p></div>}
        </div>
        <div className="market-actions">
          <div className="bench-sales">
            <div className="market-subheading"><span>BENCH SALES</span><small>Only substitutes can be sold</small></div>
            {club.squad.benchPlayerIds.length > 0 ? club.squad.benchPlayerIds.map((playerId) => {
              const player = club.roster[playerId]
              if (!player) return null
              const saleValue = saleValues[playerId] ?? 0
              return <div className="bench-sale-row" key={playerId}><span>{player.name}<small>{player.position} · {player.overall} OVR</small></span><strong>£{saleValue}k</strong><button type="button" className="button button-sell" onClick={() => onSell(playerId)} aria-label={`Sell bench player ${player.name} for £${saleValue}k`}>SELL</button></div>
            }) : <p className="no-bench-sales">No substitutes to sell yet.</p>}
          </div>
          <div className="reroll-box"><span className="market-subheading">SCOUT AGAIN</span><p>Replace all offers with a fresh seeded board.</p><button className="button button-reroll" type="button" onClick={onReroll} disabled={market.rerollIndex >= rerollLimit || club.funds < rerollCost}>{market.rerollIndex >= rerollLimit ? 'NO REROLLS LEFT' : club.funds < rerollCost ? 'NOT ENOUGH FUNDS' : `REROLL · £${rerollCost}K`}</button></div>
        </div>
        <footer className="market-footer"><span>MOCK MARKET <i>•</i> BALANCE IS PROVISIONAL</span><span>AVAILABLE FUNDS <strong>£{club.funds}k</strong></span><button className="button button-primary market-continue" type="button" onClick={onClose}>CLOSE WINDOW & CONTINUE <span>↗</span></button></footer>
      </section>
    </div>
  )
}
