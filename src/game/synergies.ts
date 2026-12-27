import type { Player, PlayerRole, SynergyProgress, SynergyRecipe, SynergyStage } from '../types/game'

/**
 * Every recipe takes three roles. Phase 2.3 grew the four two-role recipes
 * because two-role recipes meant one player made a recipe Emerging and two
 * Activated it, so the default starting XI shipped with three of five recipes
 * already complete and nothing left to discover.
 *
 * The starting XI now completes only Controlled Build-up. Channel Runner is
 * deliberately the missing piece in three recipes and is absent from the
 * starting squad, so finding one in the market is a real pivot.
 */
export const SYNERGY_RECIPES: SynergyRecipe[] = [
  { id: 'controlled-build-up', name: 'Controlled Build-up', description: 'Play out from a composed keeper through defenders who can pass and a deep playmaker.', requiredRoles: ['Sweeper Keeper', 'Ball-Playing Defender', 'Deep-Lying Playmaker'] },
  { id: 'transition-attack', name: 'Transition Attack', description: 'Win the ball deep, carry it through midfield, and threaten the space behind.', requiredRoles: ['Anchor', 'Box-to-Box', 'Channel Runner'] },
  { id: 'wide-overload', name: 'Wide Overload', description: 'Use wingback width and a creator inside to free a runner beyond the full-back.', requiredRoles: ['Wingback', 'Creator', 'Channel Runner'] },
  { id: 'midfield-control', name: 'Midfield Control', description: 'Layer protection, circulation, and invention through the middle.', requiredRoles: ['Anchor', 'Deep-Lying Playmaker', 'Box-to-Box'] },
  { id: 'direct-outlet', name: 'Direct Outlet', description: 'Hit a target forward, feed the press, and run beyond him.', requiredRoles: ['Target Forward', 'Pressing Forward', 'Channel Runner'] },
]

/**
 * A recipe is Activated when every role is present and Emerging when exactly
 * one role is missing. Anything further away is Dormant, so partial progress
 * means "one signing away" rather than "has any one of these".
 */
export function evaluateSynergies(players: Player[]): SynergyProgress[] {
  const squadRoles = new Set(players.map((player) => player.role))

  return SYNERGY_RECIPES.map((recipe) => {
    const matchedRoles = recipe.requiredRoles.filter((role) => squadRoles.has(role))
    const missing = recipe.requiredRoles.length - matchedRoles.length
    const stage = missing === 0 ? 'Activated' : missing === 1 ? 'Emerging' : 'Dormant'

    return { recipe, matchedRoles, stage }
  })
}

/** The roles a recipe still needs, in the order the recipe lists them. */
export function missingRoles(progress: SynergyProgress): PlayerRole[] {
  return progress.recipe.requiredRoles.filter((role) => !progress.matchedRoles.includes(role))
}

export interface SynergyProjection {
  recipe: SynergyRecipe
  from: SynergyStage
  to: SynergyStage
  /** True when the change is an improvement rather than a regression. */
  improves: boolean
}

/**
 * What would happen to the team's recipes if `incoming` were fielded in place
 * of `outgoing`. The market needs this: a signing sits on the bench and changes
 * nothing until it is swapped into the XI, which is invisible in the UI
 * otherwise. Pure, so it is testable and safe to call during render.
 */
export function projectSynergies(starters: Player[], incoming: Player, outgoing?: Player): SynergyProjection[] {
  const projected = outgoing
    ? starters.map((player) => player.id === outgoing.id ? incoming : player)
    : [...starters, incoming]
  const before = evaluateSynergies(starters)
  const after = evaluateSynergies(projected)
  const rank: Record<SynergyStage, number> = { Dormant: 0, Emerging: 1, Activated: 2 }

  return before
    .map((entry, index) => ({
      recipe: entry.recipe,
      from: entry.stage,
      to: after[index].stage,
      improves: rank[after[index].stage] > rank[entry.stage],
    }))
    .filter((entry) => entry.from !== entry.to)
}
