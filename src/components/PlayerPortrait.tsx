import type { Rarity } from '../types/game'

interface PlayerPortraitProps {
  name: string
  rarity: Rarity
  size?: 'small' | 'large'
}

export default function PlayerPortrait({ name, rarity, size = 'small' }: PlayerPortraitProps) {
  const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('')

  return (
    <span className={`player-portrait rarity-${rarity.toLowerCase()} portrait-${size}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
        <rect x="0" y="0" width="32" height="32" fill="currentColor" opacity=".16" />
        <rect x="8" y="5" width="16" height="4" fill="#1b201d" />
        <rect x="6" y="9" width="20" height="3" fill="#1b201d" />
        <rect x="9" y="10" width="14" height="10" fill="#c98c64" />
        <rect x="8" y="20" width="16" height="8" fill="#d9d9c9" />
        <rect x="4" y="25" width="24" height="7" fill="#526a5a" />
        <rect x="11" y="14" width="2" height="2" fill="#20221f" />
        <rect x="19" y="14" width="2" height="2" fill="#20221f" />
        <rect x="14" y="18" width="4" height="1" fill="#773f38" />
      </svg>
      <span className="portrait-initials">{initials}</span>
    </span>
  )
}
