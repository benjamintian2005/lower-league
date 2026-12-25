import type { Player } from '../types/game'
import PlayerPortrait from './PlayerPortrait'

interface PlayerInspectorProps {
  player: Player
}

const ATTRIBUTE_LABELS = [
  ['pace', 'PACE'], ['passing', 'PASSING'], ['defending', 'DEFENDING'],
  ['shooting', 'SHOOTING'], ['physical', 'PHYSICAL'], ['vision', 'VISION'],
] as const

export default function PlayerInspector({ player }: PlayerInspectorProps) {
  return (
    <section className="inspector panel" aria-labelledby="inspector-title">
      <div className="panel-topline"><span className="eyebrow">PLAYER FILE</span><span className={`rarity-pill rarity-text-${player.rarity.toLowerCase()}`}>{player.rarity}</span></div>
      <div className="inspector-hero">
        <PlayerPortrait name={player.name} rarity={player.rarity} size="large" />
        <div className="inspector-name-block">
          <p className="eyebrow">{player.position}{player.secondaryPosition ? ` / ${player.secondaryPosition}` : ''} <span>•</span> AGE {player.age}</p>
          <h2 id="inspector-title">{player.name}</h2>
          <span className="player-role">{player.role}</span>
        </div>
        <div className="inspector-rating"><strong>{player.overall}</strong><span>OVR</span></div>
      </div>
      <div className="inspector-section">
        <div className="detail-label"><span>TRAITS</span><span>INFO 02</span></div>
        <div className="trait-list">{player.traits.map((trait) => <span className="trait-chip" key={trait}><i>✳</i>{trait}</span>)}</div>
        <div className="potential-row"><span>Potential</span><strong>{player.potential} <small>CEILING</small></strong></div>
      </div>
      <div className="inspector-section attribute-section">
        <div className="detail-label"><span>ATTRIBUTES</span><span>INFO 03</span></div>
        <div className="attribute-grid">
          {ATTRIBUTE_LABELS.map(([key, label]) => {
            const value = player.attributes[key]
            return <div className="attribute" key={key}><div><span>{label}</span><strong>{value}</strong></div><span className="attribute-track"><i style={{ width: `${value}%` }} /></span></div>
          })}
        </div>
      </div>
    </section>
  )
}
