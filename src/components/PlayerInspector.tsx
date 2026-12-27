import { useEffect, useState } from 'react'
import type { Player } from '../types/game'
import PlayerPortrait from './PlayerPortrait'

interface PlayerInspectorProps {
  player: Player
}

const ATTRIBUTE_LABELS = [
  ['pace', 'PACE'], ['passing', 'PASSING'], ['defending', 'DEFENDING'],
  ['shooting', 'SHOOTING'], ['physical', 'PHYSICAL'], ['vision', 'VISION'],
] as const

/**
 * Three layers, revealed on request rather than all at once:
 *   1. Who they are   — always visible: position, rating, age, rarity, role.
 *   2. What they bring — traits and potential.
 *   3. How good they are at each thing — raw attributes.
 * Handoff section 5.3 asks for exactly this; the previous inspector showed all
 * three simultaneously, which was recorded as a known divergence.
 */
type Layer = 1 | 2 | 3

export default function PlayerInspector({ player }: PlayerInspectorProps) {
  const [layer, setLayer] = useState<Layer>(1)

  // A new player resets the view to the scannable layer, so selecting around
  // the pitch stays fast and the deeper view is always a deliberate choice.
  useEffect(() => { setLayer(1) }, [player.id])

  const potentialGap = player.potential - player.overall

  return (
    <section className="inspector panel" aria-labelledby="inspector-title">
      <div className="panel-topline">
        <span className="eyebrow">PLAYER FILE</span>
        <span className={`rarity-pill rarity-text-${player.rarity.toLowerCase()}`}>{player.rarity}</span>
      </div>

      <div className="inspector-hero">
        <PlayerPortrait name={player.name} rarity={player.rarity} size="large" />
        <div className="inspector-name-block">
          <p className="eyebrow">{player.position}{player.secondaryPosition ? ` / ${player.secondaryPosition}` : ''} <span>•</span> AGE {player.age}</p>
          <h2 id="inspector-title">{player.name}</h2>
          <span className="player-role">{player.role}</span>
        </div>
        <div className="inspector-rating"><strong>{player.overall}</strong><span>OVR</span></div>
      </div>

      <div className="inspector-summary">
        {potentialGap > 0
          ? <span className="summary-chip summary-growth">↑ {potentialGap} to grow</span>
          : <span className="summary-chip">At their ceiling</span>}
        {player.traits.length > 0 && <span className="summary-chip">{player.traits.length} trait{player.traits.length === 1 ? '' : 's'}</span>}
      </div>

      <div className="inspector-layers" role="tablist" aria-label="Level of detail">
        {([1, 2, 3] as Layer[]).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={layer === value}
            className={`layer-tab ${layer === value ? 'layer-tab-active' : ''}`}
            onClick={() => setLayer(value)}
          >
            {value === 1 ? 'Overview' : value === 2 ? 'Identity' : 'Attributes'}
          </button>
        ))}
      </div>

      {layer === 1 && (
        <div className="inspector-section" role="tabpanel">
          <p className="layer-hint">
            {player.role} · {player.position}
            {player.secondaryPosition ? `, can cover ${player.secondaryPosition}` : ''}.
            {' '}Open <strong>Identity</strong> for traits and ceiling, <strong>Attributes</strong> for the underlying numbers.
          </p>
        </div>
      )}

      {layer === 2 && (
        <div className="inspector-section" role="tabpanel">
          <div className="detail-label"><span>TRAITS</span><span>INFO 02</span></div>
          <div className="trait-list">
            {player.traits.length > 0
              ? player.traits.map((trait) => <span className="trait-chip" key={trait}><i>✳</i>{trait}</span>)
              : <span className="trait-chip trait-chip-empty">No special traits</span>}
          </div>
          <div className="potential-row"><span>Potential</span><strong>{player.potential} <small>CEILING</small></strong></div>
        </div>
      )}

      {layer === 3 && (
        <div className="inspector-section attribute-section" role="tabpanel">
          <div className="detail-label"><span>ATTRIBUTES</span><span>INFO 03</span></div>
          <div className="attribute-grid">
            {ATTRIBUTE_LABELS.map(([key, label]) => {
              const value = player.attributes[key]
              return (
                <div className="attribute" key={key}>
                  <div><span>{label}</span><strong>{value}</strong></div>
                  <span className="attribute-track"><i style={{ width: `${value}%` }} /></span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
