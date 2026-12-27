import type { Player, Position } from '../types/game'
import type { AttributeWeights, FormationSlotRole, MatchSlotWeights } from './domain'

const weights = (values: Partial<AttributeWeights>): AttributeWeights => ({
  pace: 0, passing: 0, defending: 0, shooting: 0, physical: 0, vision: 0, ...values,
})

/**
 * Position profiles shared by displayed overall ratings and match attributes.
 * These are the existing Phase 2 match weights, moved here so ratings and
 * simulation use the same position vocabulary without introducing a second scale.
 */
export const SLOT_ATTRIBUTE_WEIGHTS: Record<FormationSlotRole, MatchSlotWeights> = {
  goalkeeper: {
    attack: weights({ passing: 0.35, vision: 0.25, pace: 0.1, physical: 0.1, defending: 0.2 }),
    defence: weights({ defending: 0.45, physical: 0.2, vision: 0.2, pace: 0.1, passing: 0.05 }),
  },
  wingback: {
    attack: weights({ pace: 0.25, passing: 0.2, vision: 0.15, shooting: 0.1, physical: 0.15, defending: 0.15 }),
    defence: weights({ defending: 0.35, pace: 0.2, physical: 0.2, passing: 0.1, vision: 0.1, shooting: 0.05 }),
  },
  'centre-back': {
    attack: weights({ passing: 0.3, vision: 0.2, physical: 0.15, pace: 0.1, shooting: 0.1, defending: 0.1 }),
    defence: weights({ defending: 0.45, physical: 0.25, pace: 0.1, passing: 0.1, vision: 0.1 }),
  },
  'defensive-midfield': {
    attack: weights({ passing: 0.25, vision: 0.2, physical: 0.15, pace: 0.1, shooting: 0.1, defending: 0.2 }),
    defence: weights({ defending: 0.35, physical: 0.2, passing: 0.15, vision: 0.15, pace: 0.1, shooting: 0.05 }),
  },
  'central-midfield': {
    attack: weights({ passing: 0.25, vision: 0.2, pace: 0.15, shooting: 0.15, physical: 0.15, defending: 0.1 }),
    defence: weights({ defending: 0.25, passing: 0.2, physical: 0.2, vision: 0.15, pace: 0.15, shooting: 0.05 }),
  },
  'attacking-midfield': {
    attack: weights({ vision: 0.25, passing: 0.2, shooting: 0.2, pace: 0.15, physical: 0.1, defending: 0.1 }),
    defence: weights({ passing: 0.2, vision: 0.2, defending: 0.2, pace: 0.15, physical: 0.15, shooting: 0.1 }),
  },
  striker: {
    attack: weights({ shooting: 0.35, pace: 0.2, physical: 0.15, vision: 0.1, passing: 0.1, defending: 0.1 }),
    defence: weights({ physical: 0.2, pace: 0.2, defending: 0.2, passing: 0.15, vision: 0.15, shooting: 0.1 }),
  },
}

export const POSITION_RATING_ROLE: Record<Position, FormationSlotRole> = {
  GK: 'goalkeeper',
  LB: 'wingback',
  RB: 'wingback',
  LM: 'wingback',
  RM: 'wingback',
  CB: 'centre-back',
  CDM: 'defensive-midfield',
  CM: 'central-midfield',
  CAM: 'attacking-midfield',
  LW: 'striker',
  RW: 'striker',
  ST: 'striker',
}

const ATTRIBUTE_KEYS = ['pace', 'passing', 'defending', 'shooting', 'physical', 'vision'] as const

function weightedAttributeValue(attributes: Player['attributes'], profile: AttributeWeights) {
  const totalWeight = ATTRIBUTE_KEYS.reduce((total, key) => total + profile[key], 0)
  if (totalWeight <= 0) throw new RangeError('Player rating profiles must contain positive attribute weights.')
  return ATTRIBUTE_KEYS.reduce((total, key) => total + attributes[key] * profile[key], 0) / totalWeight
}

/** Overall is the rounded mean of the player's position-weighted attack and defence profiles. */
export function calculatePositionWeightedOverall(player: Pick<Player, 'position' | 'attributes'>): number {
  const profile = SLOT_ATTRIBUTE_WEIGHTS[POSITION_RATING_ROLE[player.position]]
  return Math.round((weightedAttributeValue(player.attributes, profile.attack) + weightedAttributeValue(player.attributes, profile.defence)) / 2)
}
