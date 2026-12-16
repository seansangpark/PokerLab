import type { StrategyRow } from '../data/preflopRanges'
import type { Action } from '../domain/types'
import { HashTable } from './HashTable'

export interface HashLookup {
  action: Action | undefined
  probes: number
}

export interface LinearLookup {
  action: Action | undefined
  comparisons: number
}

interface IndexedRow {
  key: string
  action: Action
}

/** Chart key. Example: `open:BTN|AKs`. */
export function strategyKey(situationId: string, hand: string): string {
  return `${situationId}|${hand}`
}

/**
 * The same strategy rows stored in a hash table and in an array.
 * A missing key returns no action. It is not treated as a fold.
 * n is the number of rows.
 */
export class StrategyIndex {
  private readonly table = new HashTable<Action>()
  private readonly rows: IndexedRow[]

  constructor(source: readonly StrategyRow[]) {
    this.rows = source.map((row) => ({
      key: strategyKey(row.situationId, row.hand),
      action: row.action,
    }))
    for (const row of this.rows) this.table.set(row.key, row.action)
  }

  get size(): number {
    return this.rows.length
  }

  hashLookup(situationId: string, hand: string): HashLookup {
    const action = this.table.get(strategyKey(situationId, hand))
    return { action, probes: this.table.lastProbeCount }
  }

  /** One comparison per row until the key matches or the array ends. */
  linearLookup(situationId: string, hand: string): LinearLookup {
    const key = strategyKey(situationId, hand)
    let comparisons = 0
    for (const row of this.rows) {
      comparisons++
      if (row.key === key) return { action: row.action, comparisons }
    }
    return { action: undefined, comparisons }
  }
}
