import type { Player, SynergyProgress } from '../types/game'
import { evaluateSynergies } from '../game/synergies'

interface SynergyTrackerProps {
  players: Player[]
}

const ICONS: Record<string, string> = {
  'controlled-build-up': '⌁',
  'transition-attack': '↗',
  'wide-overload': '↔',
  'midfield-control': '◈',
  'direct-outlet': '➜',
}

function SynergyRow({ progress }: { progress: SynergyProgress }) {
  const matched = progress.matchedRoles.length
  const total = progress.recipe.requiredRoles.length
  return (
    <div className={`synergy-row synergy-${progress.stage.toLowerCase()}`}>
      <span className="synergy-icon" aria-hidden="true">{ICONS[progress.recipe.id]}</span>
      <div className="synergy-copy">
        <div className="synergy-title-row"><strong>{progress.recipe.name}</strong><span>{progress.stage}</span></div>
        <p>{progress.recipe.description}</p>
        <div className="synergy-progress" aria-label={`${progress.recipe.name}: ${matched} of ${total} roles matched`}>
          {progress.recipe.requiredRoles.map((role) => <i className={progress.matchedRoles.includes(role) ? 'role-matched' : ''} key={role} title={role} />)}
          <small>{matched}/{total}</small>
        </div>
      </div>
    </div>
  )
}

export default function SynergyTracker({ players }: SynergyTrackerProps) {
  const synergies = evaluateSynergies(players)
  const activated = synergies.filter((synergy) => synergy.stage === 'Activated').length
  return (
    <section className="panel synergy-panel" aria-labelledby="synergy-title">
      <div className="panel-heading"><div><span className="eyebrow">ROLE RECIPES</span><h2 id="synergy-title">Team chemistry</h2></div><span className="synergy-count">{activated} ACTIVE</span></div>
      <p className="panel-intro">Roles combine in stages. Your manager amplifies a recipe; they never lock it.</p>
      <div className="synergy-list">{synergies.map((progress) => <SynergyRow key={progress.recipe.id} progress={progress} />)}</div>
    </section>
  )
}
