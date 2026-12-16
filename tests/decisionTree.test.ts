import { describe, expect, it } from 'vitest'
import {
  collectNodes,
  collectScenarios,
  PREFLOP_ROOTS,
  type DecisionNode,
} from '../src/algorithms/DecisionTree'
import { SITUATION_IDS } from '../src/domain/types'

function findNode(id: string): DecisionNode | undefined {
  for (const root of PREFLOP_ROOTS) {
    const match = collectNodes(root).find((node) => node.id === id)
    if (match !== undefined) return match
  }
  return undefined
}

describe('preflop decision tree', () => {
  it('visits every node once', () => {
    const nodes = PREFLOP_ROOTS.flatMap((root) => collectNodes(root))
    expect(nodes).toHaveLength(23)
    expect(new Set(nodes.map((node) => node.id)).size).toBe(nodes.length)
  })

  it('stops at a leaf', () => {
    const leaf: DecisionNode = { id: 'leaf', label: 'Fold', children: [] }
    expect(collectNodes(leaf)).toEqual([leaf])
    expect(collectScenarios([leaf])).toEqual([])
  })

  it('follows a button raise into the big blind and a 3-bet', () => {
    const raise = findNode('open:BTN:raise')
    expect(raise?.children.map((child) => child.situationId)).toEqual(['bb-vs-btn'])

    const threeBet = findNode('bb-vs-btn:3bet')
    expect(threeBet?.children.map((child) => child.situationId)).toEqual(['btn-vs-3bet'])
    expect(threeBet?.children[0]?.children.map((child) => child.label)).toEqual([
      'Fold',
      'Call',
      '4-Bet',
    ])

    expect(findNode('open:UTG:raise')?.children).toEqual([])
  })

  it('collects the same situations practice can deal', () => {
    const ids = collectScenarios(PREFLOP_ROOTS)
    expect(ids).toEqual([
      'open:UTG',
      'open:HJ',
      'open:CO',
      'open:BTN',
      'bb-vs-btn',
      'btn-vs-3bet',
      'open:SB',
    ])
    expect([...ids].sort()).toEqual([...SITUATION_IDS].sort())
  })
})
