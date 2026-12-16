import { describe, expect, it } from 'vitest'
import { StrategyIndex } from '../src/algorithms/StrategyIndex'
import { STRATEGY_ROWS } from '../src/data/preflopRanges'

const index = new StrategyIndex(STRATEGY_ROWS)

describe('strategy lookup', () => {
  it('loads every chart row', () => {
    expect(index.size).toBe(STRATEGY_ROWS.length)
    expect(index.size).toBeGreaterThan(0)
  })

  it('returns the same action from the hash table and the linear scan', () => {
    for (const row of STRATEGY_ROWS) {
      const hashed = index.hashLookup(row.situationId, row.hand)
      const linear = index.linearLookup(row.situationId, row.hand)
      expect(hashed.action).toBe(row.action)
      expect(linear.action).toBe(row.action)
    }
  })

  it('records hash probes and linear comparisons for a hit and a miss', () => {
    const hashHit = index.hashLookup('open:BTN', 'AKs')
    const linearHit = index.linearLookup('open:BTN', 'AKs')
    expect(hashHit.action).toBe('Raise')
    expect(linearHit.action).toBe('Raise')
    expect(hashHit.probes).toBeGreaterThanOrEqual(1)
    expect(linearHit.comparisons).toBeGreaterThanOrEqual(1)
    expect(hashHit.probes).toBeLessThan(linearHit.comparisons)

    const hashMiss = index.hashLookup('open:BTN', 'AKz')
    const linearMiss = index.linearLookup('open:BTN', 'AKz')
    expect(hashMiss.action).toBeUndefined()
    expect(linearMiss.action).toBeUndefined()
    expect(linearMiss.comparisons).toBe(STRATEGY_ROWS.length)
    expect(hashMiss.probes).toBeLessThan(linearMiss.comparisons)
  })

  it('does not treat an unknown situation or a real fold as a guessed action', () => {
    expect(index.hashLookup('open:BB', 'AKs').action).toBeUndefined()
    expect(index.linearLookup('open:BB', 'AKs').action).toBeUndefined()
    expect(index.hashLookup('open:UTG', '72o').action).toBe('Fold')
    expect(index.linearLookup('open:UTG', '72o').action).toBe('Fold')
  })
})
