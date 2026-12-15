import { STARTING_HANDS } from '../domain/hands'
import { findSituation, type Action, type SituationId } from '../domain/types'
import { expandRange } from './rangeNotation'

/**
 * Fixed PokerLab sample strategy for 6-max, 100 BB cash games.
 * These are simplified teaching charts, not solver output.
 * Hands that are not listed fold. Opening ranges get wider from UTG to the button.
 */

export interface ActionGroup {
  action: Action
  notation: string
}

export interface ChartDefinition {
  situationId: SituationId
  groups: readonly ActionGroup[]
}

export interface StrategyRow {
  situationId: SituationId
  hand: string
  action: Action
}

const UTG_OPEN = '66+,A9s+,ATo+,KTs+,KQo,QTs+,JTs,T9s'
const HJ_OPEN = '55+,A7s+,ATo+,K9s+,KJo+,Q9s+,QJo,J9s+,T8s+,97s+,86s+,76s,65s'
const CO_OPEN = '22+,A2s+,A8o+,K8s+,KTo+,Q8s+,QTo+,J8s+,JTo,T7s+,T9o,97s+,86s+,76s,65s,54s'
const SB_OPEN =
  '22+,A2s+,A5o+,K6s+,KTo+,Q7s+,QTo+,J7s+,JTo,T7s+,T9o,96s+,98o,85s+,86o,76s,65s,54s,43s'
const BTN_OPEN =
  '22+,A2s+,A2o+,K2s+,K9o+,Q2s+,Q8o+,J5s+,J8o+,T6s+,T8o+,96s+,97o+,85s+,86o+,74s+,64s+,53s+,43s'

export const CHART_DEFINITIONS: readonly ChartDefinition[] = [
  { situationId: 'open:UTG', groups: [{ action: 'Raise', notation: UTG_OPEN }] },
  { situationId: 'open:HJ', groups: [{ action: 'Raise', notation: HJ_OPEN }] },
  { situationId: 'open:CO', groups: [{ action: 'Raise', notation: CO_OPEN }] },
  { situationId: 'open:BTN', groups: [{ action: 'Raise', notation: BTN_OPEN }] },
  { situationId: 'open:SB', groups: [{ action: 'Raise', notation: SB_OPEN }] },
  {
    situationId: 'bb-vs-btn',
    groups: [
      { action: '3-Bet', notation: 'TT+,AQs+,AQo+,KQs,A5s-A2s' },
      { action: 'Call', notation: '22-99,AJs-A6s,AJo-ATo,KJs-KTs,KQo,QJs-T9s,98s-65s' },
    ],
  },
  {
    situationId: 'btn-vs-3bet',
    groups: [
      { action: '4-Bet', notation: 'QQ+,AKs,AKo,A5s-A4s' },
      { action: 'Call', notation: 'JJ-77,AQs-ATs,AQo-AJo,KQs-JTs,KJs' },
    ],
  },
]

/** Expand one chart so every starting hand has exactly one legal action. */
export function compileChart(definition: ChartDefinition): StrategyRow[] {
  const situation = findSituation(definition.situationId)
  if (situation === undefined) throw new Error(`unknown situation ${definition.situationId}`)
  if (!situation.actions.includes('Fold')) {
    throw new Error(`${definition.situationId} has no Fold action`)
  }

  const assigned = new Map<string, Action>()
  for (const group of definition.groups) {
    if (!situation.actions.includes(group.action)) {
      throw new Error(`${group.action} is not a legal action for ${definition.situationId}`)
    }
    for (const code of expandRange(group.notation)) {
      if (assigned.has(code)) {
        throw new Error(`${code} is listed more than once in ${definition.situationId}`)
      }
      assigned.set(code, group.action)
    }
  }

  return STARTING_HANDS.map((hand) => ({
    situationId: definition.situationId,
    hand: hand.code,
    action: assigned.get(hand.code) ?? 'Fold',
  }))
}

export const STRATEGY_ROWS: readonly StrategyRow[] = CHART_DEFINITIONS.flatMap((definition) =>
  compileChart(definition),
)

export function rowsFor(situationId: SituationId): StrategyRow[] {
  return STRATEGY_ROWS.filter((row) => row.situationId === situationId)
}

/** Linear scan of the compiled chart. Later lookup uses the hash table. */
export function actionFor(situationId: string, handCode: string): Action | undefined {
  if (findSituation(situationId) === undefined) return undefined
  for (const row of STRATEGY_ROWS) {
    if (row.situationId === situationId && row.hand === handCode) return row.action
  }
  return undefined
}
