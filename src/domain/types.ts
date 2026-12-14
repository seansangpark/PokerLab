export const POSITIONS = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'] as const
export type Position = (typeof POSITIONS)[number]

export const ACTIONS = ['Fold', 'Call', 'Raise', '3-Bet', '4-Bet'] as const
export type Action = (typeof ACTIONS)[number]

export const SITUATION_IDS = [
  'open:UTG',
  'open:HJ',
  'open:CO',
  'open:BTN',
  'open:SB',
  'bb-vs-btn',
  'btn-vs-3bet',
] as const
export type SituationId = (typeof SITUATION_IDS)[number]

export const HAND_CATEGORIES = ['pair', 'suited', 'offsuit'] as const
export type HandCategory = (typeof HAND_CATEGORIES)[number]

export interface Situation {
  id: SituationId
  position: Position
  label: string
  actions: readonly Action[]
}

export const SITUATIONS: readonly Situation[] = [
  { id: 'open:UTG', position: 'UTG', label: 'UTG, unopened pot', actions: ['Fold', 'Raise'] },
  { id: 'open:HJ', position: 'HJ', label: 'HJ, unopened pot', actions: ['Fold', 'Raise'] },
  { id: 'open:CO', position: 'CO', label: 'CO, unopened pot', actions: ['Fold', 'Raise'] },
  { id: 'open:BTN', position: 'BTN', label: 'BTN, unopened pot', actions: ['Fold', 'Raise'] },
  { id: 'open:SB', position: 'SB', label: 'SB, unopened pot', actions: ['Fold', 'Raise'] },
  {
    id: 'bb-vs-btn',
    position: 'BB',
    label: 'BB facing a BTN raise',
    actions: ['Fold', 'Call', '3-Bet'],
  },
  {
    id: 'btn-vs-3bet',
    position: 'BTN',
    label: 'BTN facing a BB 3-bet',
    actions: ['Fold', 'Call', '4-Bet'],
  },
]

/** Linear search over the seven supported situations. */
export function findSituation(id: string): Situation | undefined {
  for (const situation of SITUATIONS) {
    if (situation.id === id) return situation
  }
  return undefined
}
