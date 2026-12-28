import type { LineupSlot, Player } from '../types/game'
import { calculatePositionWeightedOverall } from '../game/player-rating'

const STARTER_DEFINITIONS: Player[] = [
  { id: 'ivo-markovic', name: 'Ivo Marković', position: 'GK', overall: 78, age: 25, rarity: 'Uncommon', role: 'Sweeper Keeper', traits: ['Quick off line', 'Calm under pressure'], potential: 81, attributes: { pace: 57, passing: 70, defending: 77, shooting: 38, physical: 72, vision: 66 } },
  { id: 'nico-silva', name: 'Nico Silva', position: 'LB', overall: 73, age: 23, rarity: 'Common', role: 'Wingback', traits: ['Endless engine'], potential: 82, attributes: { pace: 82, passing: 68, defending: 69, shooting: 54, physical: 67, vision: 64 } },
  { id: 'amir-rahal', name: 'Amir Rahal', position: 'CB', overall: 76, age: 27, rarity: 'Uncommon', role: 'Ball-Playing Defender', traits: ['Line breaker'], potential: 77, attributes: { pace: 66, passing: 78, defending: 79, shooting: 42, physical: 76, vision: 74 } },
  { id: 'luca-vale', name: 'Luca Vale', position: 'CB', overall: 71, age: 30, rarity: 'Common', role: 'Defensive Stalwart', traits: ['Aerial presence'], potential: 71, attributes: { pace: 58, passing: 61, defending: 76, shooting: 40, physical: 82, vision: 55 } },
  { id: 'jonas-pike', name: 'Jonas Pike', position: 'CB', overall: 74, age: 21, rarity: 'Common', role: 'Ball-Playing Defender', traits: ['Composed'], potential: 86, attributes: { pace: 71, passing: 74, defending: 75, shooting: 43, physical: 73, vision: 72 } },
  { id: 'mateo-reyes', name: 'Mateo Reyes', position: 'RB', overall: 75, age: 26, rarity: 'Uncommon', role: 'Wingback', traits: ['Overlap instinct'], potential: 78, attributes: { pace: 79, passing: 72, defending: 71, shooting: 56, physical: 70, vision: 69 } },
  { id: 'oskar-venn', name: 'Oskar Venn', position: 'CDM', overall: 77, age: 28, rarity: 'Uncommon', role: 'Anchor', traits: ['Second-ball hunter'], potential: 77, attributes: { pace: 64, passing: 76, defending: 80, shooting: 59, physical: 80, vision: 72 } },
  { id: 'ravi-dyer', name: 'Ravi Dyer', position: 'CM', overall: 79, age: 24, rarity: 'Uncommon', role: 'Deep-Lying Playmaker', traits: ['Tempo setter'], potential: 85, attributes: { pace: 70, passing: 84, defending: 70, shooting: 68, physical: 71, vision: 86 } },
  { id: 'milo-arendt', name: 'Milo Arendt', position: 'CAM', overall: 80, age: 22, rarity: 'Rare', role: 'Creator', traits: ['Between the lines', 'One-touch'], potential: 89, attributes: { pace: 78, passing: 86, defending: 48, shooting: 76, physical: 61, vision: 88 } },
  { id: 'idris-kone', name: 'Idris Koné', position: 'ST', overall: 81, age: 29, rarity: 'Rare', role: 'Target Forward', traits: ['Near-post menace'], potential: 81, attributes: { pace: 72, passing: 67, defending: 43, shooting: 84, physical: 88, vision: 70 } },
  { id: 'emil-novak', name: 'Emil Novak', position: 'ST', overall: 76, age: 20, rarity: 'Common', role: 'Pressing Forward', traits: ['Blind-side run'], potential: 88, attributes: { pace: 86, passing: 63, defending: 37, shooting: 78, physical: 68, vision: 75 } },
]

export const STARTERS: Player[] = STARTER_DEFINITIONS.map((player) => ({
  ...player,
  overall: calculatePositionWeightedOverall(player),
}))

export const STARTING_LINEUP: LineupSlot[] = [
  { id: 'gk', position: 'GK', playerId: 'ivo-markovic' },
  { id: 'lb', position: 'LB', playerId: 'nico-silva' },
  { id: 'lcb', position: 'CB', playerId: 'amir-rahal' },
  { id: 'cb', position: 'CB', playerId: 'luca-vale' },
  { id: 'rcb', position: 'CB', playerId: 'jonas-pike' },
  { id: 'rb', position: 'RB', playerId: 'mateo-reyes' },
  { id: 'cdm', position: 'CDM', playerId: 'oskar-venn' },
  { id: 'cm', position: 'CM', playerId: 'ravi-dyer' },
  { id: 'cam', position: 'CAM', playerId: 'milo-arendt' },
  { id: 'lst', position: 'ST', playerId: 'idris-kone' },
  { id: 'rst', position: 'ST', playerId: 'emil-novak' },
]

const MARKET_POOL_DEFINITIONS: Player[] = [
  { id: 'selma-rios', name: 'Selma Ríos', position: 'LW', secondaryPosition: 'ST', overall: 74, age: 19, rarity: 'Rare', role: 'Channel Runner', traits: ['Late arrival'], potential: 90, price: 18, attributes: { pace: 88, passing: 68, defending: 42, shooting: 76, physical: 62, vision: 71 } },
  { id: 'davi-orta', name: 'Davi Orta', position: 'CM', secondaryPosition: 'CDM', overall: 72, age: 20, rarity: 'Uncommon', role: 'Box-to-Box', traits: ['Relentless'], potential: 87, price: 14, attributes: { pace: 75, passing: 73, defending: 69, shooting: 67, physical: 74, vision: 72 } },
  { id: 'aren-varga', name: 'Aren Varga', position: 'CB', secondaryPosition: 'CDM', overall: 75, age: 24, rarity: 'Rare', role: 'Ball-Playing Defender', traits: ['Brave passer'], potential: 82, price: 17, attributes: { pace: 69, passing: 77, defending: 78, shooting: 45, physical: 78, vision: 73 } },
  { id: 'marek-sol', name: 'Marek Sol', position: 'ST', overall: 78, age: 26, rarity: 'Rare', role: 'Pressing Forward', traits: ['First defender'], potential: 80, price: 20, attributes: { pace: 82, passing: 65, defending: 50, shooting: 81, physical: 76, vision: 68 } },
  { id: 'kofi-mensah', name: 'Kofi Mensah', position: 'RB', secondaryPosition: 'RM', overall: 70, age: 22, rarity: 'Common', role: 'Wingback', traits: ['Relentless'], potential: 79, price: 9, attributes: { pace: 76, passing: 66, defending: 67, shooting: 48, physical: 72, vision: 61 } },
  { id: 'ana-silveira', name: 'Ana Silveira', position: 'CAM', secondaryPosition: 'CM', overall: 76, age: 24, rarity: 'Rare', role: 'Creator', traits: ['One-touch'], potential: 83, price: 19, attributes: { pace: 73, passing: 82, defending: 46, shooting: 72, physical: 60, vision: 85 } },
  { id: 'tomas-beric', name: 'Tomas Berić', position: 'CDM', secondaryPosition: 'CB', overall: 69, age: 27, rarity: 'Common', role: 'Anchor', traits: ['Second-ball hunter'], potential: 70, price: 8, attributes: { pace: 61, passing: 68, defending: 73, shooting: 52, physical: 78, vision: 65 } },
  { id: 'elle-voss', name: 'Elle Voss', position: 'LM', secondaryPosition: 'LW', overall: 73, age: 21, rarity: 'Uncommon', role: 'Channel Runner', traits: ['Late arrival'], potential: 85, price: 13, attributes: { pace: 82, passing: 70, defending: 54, shooting: 69, physical: 66, vision: 75 } },
  { id: 'jules-mercer', name: 'Jules Mercer', position: 'CM', secondaryPosition: 'CAM', overall: 74, age: 25, rarity: 'Uncommon', role: 'Deep-Lying Playmaker', traits: ['Tempo setter'], potential: 78, price: 15, attributes: { pace: 65, passing: 79, defending: 66, shooting: 64, physical: 67, vision: 80 } },
  { id: 'rafa-ibarra', name: 'Rafa Ibarra', position: 'CB', secondaryPosition: 'RB', overall: 72, age: 23, rarity: 'Uncommon', role: 'Defensive Stalwart', traits: ['Aerial presence'], potential: 82, price: 12, attributes: { pace: 70, passing: 64, defending: 75, shooting: 44, physical: 77, vision: 58 } },
  { id: 'niko-adebayo', name: 'Niko Adebayo', position: 'ST', secondaryPosition: 'RW', overall: 75, age: 22, rarity: 'Rare', role: 'Target Forward', traits: ['Near-post menace'], potential: 85, price: 18, attributes: { pace: 76, passing: 62, defending: 39, shooting: 80, physical: 81, vision: 64 } },
  { id: 'maya-chen', name: 'Maya Chen', position: 'GK', overall: 71, age: 20, rarity: 'Uncommon', role: 'Sweeper Keeper', traits: ['Calm under pressure'], potential: 84, price: 11, attributes: { pace: 60, passing: 72, defending: 73, shooting: 35, physical: 68, vision: 70 } },
  { id: 'omar-kin', name: 'Omar Kin', position: 'RM', secondaryPosition: 'RB', overall: 68, age: 19, rarity: 'Common', role: 'Wingback', traits: ['Overlap instinct'], potential: 83, price: 7, attributes: { pace: 80, passing: 65, defending: 60, shooting: 52, physical: 62, vision: 66 } },
]

export const MARKET_POOL: Player[] = MARKET_POOL_DEFINITIONS.map((player) => ({
  ...player,
  overall: calculatePositionWeightedOverall(player),
}))

export const PLAYER_RATING_RECONCILIATION = [...STARTER_DEFINITIONS, ...MARKET_POOL_DEFINITIONS].map((player) => ({
  id: player.id,
  name: player.name,
  position: player.position,
  declaredOverall: player.overall,
  calculatedOverall: calculatePositionWeightedOverall(player),
  difference: calculatePositionWeightedOverall(player) - player.overall,
}))

export const TRANSFER_MARKET = MARKET_POOL.slice(0, 4)

export const INITIAL_FUNDS = 48

