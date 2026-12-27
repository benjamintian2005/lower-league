import type { LineupSlot, Player } from '../types/game'
import { FIVE_THREE_TWO } from '../game/formations'
import PlayerCard from './PlayerCard'

interface FootballPitchProps {
  lineup: LineupSlot[]
  players: Record<string, Player>
  selectedBenchPlayerId: string | null
  inspectedPlayerId: string
  onSelectSlot: (slot: LineupSlot) => void
}

const ROWS = [
  ['lst', 'rst'],
  ['cdm', 'cm', 'cam'],
  ['lb', 'lcb', 'cb', 'rcb', 'rb'],
  ['gk'],
]

export default function FootballPitch({ lineup, players, selectedBenchPlayerId, inspectedPlayerId, onSelectSlot }: FootballPitchProps) {
  const slotMap = new Map(lineup.map((slot) => [slot.id, slot]))

  return (
    <section className="pitch-section" aria-labelledby="pitch-title">
      <div className="section-heading pitch-heading">
        <div><p className="eyebrow">TACTICAL BOARD <span>•</span> 5-3-2</p><h2 id="pitch-title">Starting XI</h2></div>
        <span className="pitch-status"><i /> READY</span>
      </div>
      <div className="pitch-frame">
        <div className="pitch-lines" aria-hidden="true">
          <span className="pitch-center-line" /><span className="pitch-center-circle" />
          <span className="pitch-box pitch-box-top" /><span className="pitch-goal pitch-goal-top" />
          <span className="pitch-box pitch-box-bottom" /><span className="pitch-goal pitch-goal-bottom" />
          <span className="pitch-corner pitch-corner-one" /><span className="pitch-corner pitch-corner-two" />
          <span className="pitch-corner pitch-corner-three" /><span className="pitch-corner pitch-corner-four" />
        </div>
        <div className="pitch-players">
          {ROWS.map((row, rowIndex) => (
            <div className={`pitch-row pitch-row-${rowIndex}`} key={rowIndex}>
              {row.map((slotId) => {
                const slot = slotMap.get(slotId)!
                const formationSlot = FIVE_THREE_TWO.slots.find((candidate) => candidate.id === slot.id)!
                const player = players[slot.playerId]
                return (
                  <div className="pitch-player" key={slot.id}>
                    <span className="position-label">{formationSlot.label}</span>
                    <PlayerCard
                      player={player}
                      fitPlayer={selectedBenchPlayerId ? players[selectedBenchPlayerId] : undefined}
                      slotPosition={slot.position}
                      slotCompatiblePositions={formationSlot.naturalPositions}
                      slotLabel={formationSlot.label}
                      selected={inspectedPlayerId === player.id}
                      swapTarget={Boolean(selectedBenchPlayerId)}
                      onClick={() => onSelectSlot(slot)}
                      className="pitch-card"
                    />
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        <span className="pitch-label pitch-label-top">LOWER LEAGUE FC <span>EST. 2026</span></span>
        <span className="pitch-label pitch-label-bottom">HOME GROUND <span>DIVISION 10</span></span>
      </div>
      <p className="pitch-hint">{selectedBenchPlayerId ? 'Choose a starter to swap with your selected substitute.' : 'Select a player to inspect. Select a substitute, then choose a starter to swap.'}</p>
    </section>
  )
}
