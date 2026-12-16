import type { SituationId } from '../domain/types'

/** A legal-action node. Chart recommendations are not stored here. */
export interface DecisionNode {
  readonly id: string
  readonly label: string
  readonly situationId?: SituationId
  readonly children: readonly DecisionNode[]
}

function terminal(id: string, label: string): DecisionNode {
  return { id, label, children: [] }
}

function shallowOpen(position: 'UTG' | 'HJ' | 'CO' | 'SB'): DecisionNode {
  const situationId = `open:${position}` as const
  return {
    id: situationId,
    label: `${position}, unopened pot`,
    situationId,
    children: [terminal(`${situationId}:fold`, 'Fold'), terminal(`${situationId}:raise`, 'Raise')],
  }
}

const btnVs3Bet: DecisionNode = {
  id: 'btn-vs-3bet',
  label: 'BTN facing a BB 3-bet',
  situationId: 'btn-vs-3bet',
  children: [
    terminal('btn-vs-3bet:fold', 'Fold'),
    terminal('btn-vs-3bet:call', 'Call'),
    terminal('btn-vs-3bet:4bet', '4-Bet'),
  ],
}

const bbVsBtn: DecisionNode = {
  id: 'bb-vs-btn',
  label: 'BB facing a BTN raise',
  situationId: 'bb-vs-btn',
  children: [
    terminal('bb-vs-btn:fold', 'Fold'),
    terminal('bb-vs-btn:call', 'Call'),
    { id: 'bb-vs-btn:3bet', label: '3-Bet', children: [btnVs3Bet] },
  ],
}

const btnOpen: DecisionNode = {
  id: 'open:BTN',
  label: 'BTN, unopened pot',
  situationId: 'open:BTN',
  children: [
    terminal('open:BTN:fold', 'Fold'),
    { id: 'open:BTN:raise', label: 'Raise', children: [bbVsBtn] },
  ],
}

/** Opening spots in seat order. Only a button raise continues to another decision. */
export const PREFLOP_ROOTS: readonly DecisionNode[] = [
  shallowOpen('UTG'),
  shallowOpen('HJ'),
  shallowOpen('CO'),
  btnOpen,
  shallowOpen('SB'),
]

/** Visit every node in a subtree once. A tree with n nodes takes O(n) time. */
export function collectNodes(node: DecisionNode): DecisionNode[] {
  const nodes: DecisionNode[] = []
  function visit(current: DecisionNode): void {
    nodes.push(current)
    for (const child of current.children) visit(child)
  }
  visit(node)
  return nodes
}

/** Hero decisions in preorder. Action nodes that only continue the hand are skipped. */
export function collectScenarios(roots: readonly DecisionNode[]): SituationId[] {
  const ids: SituationId[] = []
  for (const root of roots) {
    for (const node of collectNodes(root)) {
      if (node.situationId !== undefined) ids.push(node.situationId)
    }
  }
  return ids
}
