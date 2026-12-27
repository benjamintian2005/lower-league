import type { FormationDefinition } from './domain'

export const FIVE_THREE_TWO: FormationDefinition = {
  id: '5-3-2',
  name: '5-3-2',
  slots: [
    { id: 'gk', label: 'GK', role: 'goalkeeper', naturalPositions: ['GK'] },
    { id: 'lb', label: 'LWB', role: 'wingback', naturalPositions: ['LB', 'LM', 'LW'] },
    { id: 'lcb', label: 'LCB', role: 'centre-back', naturalPositions: ['CB'] },
    { id: 'cb', label: 'CB', role: 'centre-back', naturalPositions: ['CB'] },
    { id: 'rcb', label: 'RCB', role: 'centre-back', naturalPositions: ['CB'] },
    { id: 'rb', label: 'RWB', role: 'wingback', naturalPositions: ['RB', 'RM', 'RW'] },
    { id: 'cdm', label: 'DM', role: 'defensive-midfield', naturalPositions: ['CDM', 'CM'] },
    { id: 'cm', label: 'CM', role: 'central-midfield', naturalPositions: ['CM', 'CDM', 'CAM'] },
    { id: 'cam', label: 'AM', role: 'attacking-midfield', naturalPositions: ['CAM', 'CM'] },
    { id: 'lst', label: 'ST', role: 'striker', naturalPositions: ['ST', 'LW', 'RW'] },
    { id: 'rst', label: 'ST', role: 'striker', naturalPositions: ['ST', 'LW', 'RW'] },
  ],
}

export const FORMATIONS: Record<string, FormationDefinition> = {
  [FIVE_THREE_TWO.id]: FIVE_THREE_TWO,
}
