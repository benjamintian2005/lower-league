import type { Player, SynergyProgress } from '../types/game'
import { evaluateSynergies, missingRoles } from '../game/synergies'

interface SynergyTrackerProps {
  players: Player[]
  /** Bench players, so the panel can point out a fix already on the roster. */
  bench?: Player[]
}

const ICONS: Record<string, string> = {
  'controlled-build-up': '⌁',
  'transition-attack': '↗',
  'wide-overload': '↔',
  'midfield-control': '◈',
  'direct-outlet': '➜',
}

function SynergyRow({ progress, bench }: { progress: SynergyProgress; bench: Player[] }) {
  const matched = progress.matchedRoles.length
  const total = progress.recipe.requiredRoles.length
  const missing = missingRoles(progress)
  // A recipe one role short is the interesting case: name the role, and say so
  // out loud if the player already owns someone who fills it.
  const oneAway = missing.length === 1
  const benchFix = oneAway ? bench.find((player) => player.role === missing[0]) : undefined

  return (
    <div className={`synergy-row synergy-${progress.stage.toLowerCase()}`}>
      <span className="synergy-icon" aria-hidden="true">{ICONS[progress.recipe.id]}</span>
      <div className="synergy-copy">
        <div className="synergy-title-row"><strong>{progress.recipe.name}</strong><span>{progress.stage}</span></div>
        <p>{progress.recipe.description}</p>
        <div className="synergy-progress" aria-label={`${progress.recipe.name}: ${matched} of ${total} roles matched`}>
          {progress.recipe.requiredRoles.map((role) => (
            <i className={progress.matchedRoles.includes(role) ? 'role-matched' : ''} key={role} title={role} />
          ))}
          <small>{matched}/{total}</small>
        </div>
        {missing.length > 0 && (
          <p className={`synergy-missing ${oneAway ? 'synergy-one-away' : ''}`}>
            {oneAway
              ? benchFix
                ? <>Field <strong>{benchFix.name}</strong> to complete this</>
                : <>Needs a <strong>{missing[0]}</strong></>
              : <>Needs {missing.map((role) => role).join(' and ')}</>}
          </p>
        )}
      </div>
    </div>
  )
}

export default function SynergyTracker({ players, bench = [] }: SynergyTrackerProps) {
  const synergies = evaluateSynergies(players)
  const activated = synergies.filter((synergy) => synergy.stage === 'Activated').length
  // Sort so finished recipes sit at the top and the nearly-there ones follow:
  // the panel should read as a to-do list, not a static catalogue.
  const order = { Activated: 0, Emerging: 1, Dormant: 2 } as const
  const sorted = [...synergies].sort((left, right) => order[left.stage] - order[right.stage])

  return (
    <section className="panel synergy-panel" aria-labelledby="synergy-title">
      <div className="panel-heading">
        <div><span className="eyebrow">ROLE RECIPES</span><h2 id="synergy-title">Team chemistry</h2></div>
        <span className="synergy-count">{activated} ACTIVE</span>
      </div>
      <p className="panel-intro">Roles combine in stages. Your manager amplifies a recipe; they never lock it.</p>
      <div className="synergy-list">
        {sorted.map((progress) => <SynergyRow key={progress.recipe.id} progress={progress} bench={bench} />)}
      </div>
    </section>
  )
}
