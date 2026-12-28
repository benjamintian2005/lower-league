import type { Player, Position } from '../types/game'
import PlayerPortrait from './PlayerPortrait'

interface PlayerCardProps {
  player: Player
  fitPlayer?: Player
  slotPosition?: Position
  slotCompatiblePositions?: Position[]
  slotLabel?: string
  selected?: boolean
  swapTarget?: boolean
  onClick: () => void
  className?: string
  actionLabel?: string
}

export default function PlayerCard({ player, fitPlayer, slotPosition, slotCompatiblePositions, slotLabel, selected = false, swapTarget = false, onClick, className = '', actionLabel: providedActionLabel }: PlayerCardProps) {
  const candidate = fitPlayer ?? player
  const fitPositions = slotCompatiblePositions ?? (slotPosition ? [slotPosition] : [])
  const fit = fitPositions.length === 0 || fitPositions.includes(candidate.position) || Boolean(candidate.secondaryPosition && fitPositions.includes(candidate.secondaryPosition))
  const displaySlot = slotLabel ?? slotPosition
  const actionLabel = providedActionLabel ?? (swapTarget ? `Swap ${player.name} out for selected substitute${fit ? '' : `, out of position at ${displaySlot}`}` : `Inspect ${player.name}, ${player.overall} overall, ${player.position}, age ${player.age}`)

  return (
    <button
      type="button"
      className={`player-card rarity-border-${player.rarity.toLowerCase()} ${selected ? 'is-selected' : ''} ${swapTarget ? 'is-swap-target' : ''} ${!fit ? 'out-of-position' : ''} ${className}`}
      onClick={onClick}
      aria-label={actionLabel}
      aria-pressed={selected}
      title={displaySlot && !fit ? `Out of position at ${displaySlot}` : undefined}
    >
      <PlayerPortrait name={player.name} rarity={player.rarity} />
      <span className="player-card-info">
        <span className="player-card-name">{player.name}</span>
        <span className="player-card-meta"><b>{player.position}</b><span>AGE {player.age}</span></span>
      </span>
      <strong className="player-overall">{player.overall}</strong>
      {!fit && <span className="fit-warning" aria-label={`Out of position at ${displaySlot}`}>!</span>}
    </button>
  )
}
