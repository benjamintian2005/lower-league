import type { Player, SynergyProgress, SynergyRecipe } from '../types/game'

export const SYNERGY_RECIPES: SynergyRecipe[] = [
  { id: 'controlled-build-up', name: 'Controlled Build-up', description: 'Build through composed defenders and a deep playmaker.', requiredRoles: ['Ball-Playing Defender', 'Deep-Lying Playmaker'] },
  { id: 'transition-attack', name: 'Transition Attack', description: 'Win the ball, then threaten space behind.', requiredRoles: ['Anchor', 'Channel Runner'] },
  { id: 'wide-overload', name: 'Wide Overload', description: 'Use wingback width to open a creator inside.', requiredRoles: ['Wingback', 'Creator'] },
  { id: 'midfield-control', name: 'Midfield Control', description: 'Layer protection, circulation, and invention.', requiredRoles: ['Anchor', 'Deep-Lying Playmaker', 'Creator'] },
  { id: 'direct-outlet', name: 'Direct Outlet', description: 'Connect a target forward to a runner beyond.', requiredRoles: ['Target Forward', 'Channel Runner'] },
]

export function evaluateSynergies(players: Player[]): SynergyProgress[] {
  const squadRoles = new Set(players.map((player) => player.role))

  return SYNERGY_RECIPES.map((recipe) => {
    const matchedRoles = recipe.requiredRoles.filter((role) => squadRoles.has(role))
    const stage = matchedRoles.length === 0
      ? 'Dormant'
      : matchedRoles.length === recipe.requiredRoles.length
        ? 'Activated'
        : 'Emerging'

    return { recipe, matchedRoles, stage }
  })
}
