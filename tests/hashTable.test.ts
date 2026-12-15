import { describe, expect, it } from 'vitest'
import { bucketIndex, HashTable } from '../src/algorithms/HashTable'
import type { Action } from '../src/domain/types'

function collidingKeys(capacity: number): [string, string] {
  const firstInBucket = new Map<number, string>()
  for (let i = 0; i < 5000; i++) {
    const key = `hand-${i}`
    const bucket = bucketIndex(key, capacity)
    const earlier = firstInBucket.get(bucket)
    if (earlier !== undefined) return [earlier, key]
    firstInBucket.set(bucket, key)
  }
  throw new Error(`no collision found for capacity ${capacity}`)
}

function keyInOtherBucket(occupied: string, capacity: number): string {
  const taken = bucketIndex(occupied, capacity)
  for (let i = 0; i < 5000; i++) {
    const key = `miss-${i}`
    if (bucketIndex(key, capacity) !== taken) return key
  }
  throw new Error('no key in a different bucket')
}

describe('HashTable', () => {
  it('returns a stored action and counts one probe on a one-node chain', () => {
    const table = new HashTable<Action>()
    table.set('open:BTN|AKs', 'Raise')

    expect(table.get('open:BTN|AKs')).toBe('Raise')
    expect(table.lastProbeCount).toBe(1)
    expect(table.size).toBe(1)
  })

  it('misses a key that was never stored', () => {
    const table = new HashTable<Action>(8)
    expect(table.get('open:BTN|72o')).toBeUndefined()
    expect(table.lastProbeCount).toBe(0)

    table.set('open:BTN|AKs', 'Raise')
    const missing = keyInOtherBucket('open:BTN|AKs', table.capacity)
    expect(table.get(missing)).toBeUndefined()
    expect(table.lastProbeCount).toBe(0)
  })

  it('overwrites the value for an existing key without growing', () => {
    const table = new HashTable<Action>(8)
    table.set('open:BTN|AKs', 'Raise')
    table.set('open:BTN|AKs', 'Fold')

    expect(table.get('open:BTN|AKs')).toBe('Fold')
    expect(table.size).toBe(1)
    expect(table.capacity).toBe(8)
  })

  it('chains two keys that land in the same bucket', () => {
    const capacity = 8
    const [first, second] = collidingKeys(capacity)
    const table = new HashTable<Action>(capacity)
    table.set(first, 'Fold')
    table.set(second, 'Raise')

    expect(table.capacity).toBe(capacity)
    expect(table.get(first)).toBe('Fold')
    expect(table.lastProbeCount).toBe(1)
    expect(table.get(second)).toBe('Raise')
    expect(table.lastProbeCount).toBe(2)
  })

  it('doubles capacity above a 0.75 load factor and keeps every entry', () => {
    const table = new HashTable<Action>(8)
    const actions: Action[] = ['Fold', 'Call', 'Raise', '3-Bet', '4-Bet', 'Fold']

    for (let i = 0; i < actions.length; i++) {
      table.set(`spot-${i}`, actions[i] ?? 'Fold')
    }
    expect(table.capacity).toBe(8)
    expect(table.size).toBe(6)

    table.set('spot-6', 'Raise')
    expect(table.capacity).toBe(16)
    expect(table.size).toBe(7)

    for (let i = 0; i < actions.length; i++) {
      expect(table.get(`spot-${i}`)).toBe(actions[i])
    }
    expect(table.get('spot-6')).toBe('Raise')
  })

  it('rejects a nonpositive capacity', () => {
    expect(() => new HashTable(0)).toThrow(/positive integer/)
    expect(() => new HashTable(-4)).toThrow(/positive integer/)
  })
})
