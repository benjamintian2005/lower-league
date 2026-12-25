export const POSITIONS = [
  'GK', 'LB', 'RB', 'CB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST',
] as const

export type Position = (typeof POSITIONS)[number]

export const PLAYER_ROLES = [
  'Sweeper Keeper',
  'Ball-Playing Defender',
  'Defensive Stalwart',
  'Wingback',
  'Anchor',
  'Deep-Lying Playmaker',
  'Box-to-Box',
  'Creator',
  'Target Forward',
  'Channel Runner',
  'Pressing Forward',
] as const

export type PlayerRole = (typeof PLAYER_ROLES)[number]
export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Elite'

export interface FootballAttributes {
  pace: number
  passing: number
  defending: number
  shooting: number
  physical: number
  vision: number
}

export interface Player {
  id: string
  name: string
  position: Position
  secondaryPosition?: Position
  overall: number
  age: number
  rarity: Rarity
  role: PlayerRole
  traits: string[]
  potential: number
  attributes: FootballAttributes
  price?: number
}

export interface LineupSlot {
  id: string
  position: Position
  playerId: string
}

export interface SynergyRecipe {
  id: string
  name: string
  description: string
  requiredRoles: PlayerRole[]
}

export type SynergyStage = 'Dormant' | 'Emerging' | 'Activated'

export interface SynergyProgress {
  recipe: SynergyRecipe
  matchedRoles: PlayerRole[]
  stage: SynergyStage
}
