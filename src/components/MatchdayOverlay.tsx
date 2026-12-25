interface MatchdayOverlayProps {
  matchday: number
  onClose: () => void
}

export default function MatchdayOverlay({ matchday, onClose }: MatchdayOverlayProps) {
  return (
    <div className="overlay-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="matchday-modal" role="dialog" aria-modal="true" aria-labelledby="matchday-title">
        <span className="eyebrow">NEXT GAME PHASE <span>•</span> DIVISION 10</span>
        <span className="matchday-mark" aria-hidden="true">✦</span>
        <p className="matchday-kicker">MATCHDAY {matchday}</p>
        <h2 id="matchday-title">Squad's ready.</h2>
        <p className="matchday-copy">Your next fixture is up. This first slice keeps the focus on squad decisions; match resolution comes later.</p>
        <div className="matchday-details"><span><small>FORMATION</small><strong>5 — 3 — 2</strong></span><span><small>STARTERS</small><strong>11 / 11</strong></span><span><small>CHEMISTRY</small><strong>LIVE</strong></span></div>
        <button className="button button-primary matchday-return" type="button" onClick={onClose}>BACK TO SQUAD <span>↗</span></button>
      </section>
    </div>
  )
}
