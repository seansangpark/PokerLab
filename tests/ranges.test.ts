import { describe, expect, it } from 'vitest'
import { expandRange } from '../src/data/rangeNotation'
import { actionFor, compileChart, rowsFor, STRATEGY_ROWS } from '../src/data/preflopRanges'
import { findHand } from '../src/domain/hands'
import { SITUATIONS, type SituationId } from '../src/domain/types'

function sorted(notation: string): string[] {
  return [...expandRange(notation)].sort()
}

function raiseSet(situationId: SituationId): Set<string> {
  return new Set(
    rowsFor(situationId)
      .filter((row) => row.action === 'Raise')
      .map((row) => row.hand),
  )
}

function missingFrom(wider: SituationId, tighter: SituationId): string[] {
  const wide = raiseSet(wider)
  return [...raiseSet(tighter)].filter((hand) => !wide.has(hand)).sort()
}

describe('range notation', () => {
  it('expands pairs, plus ranges, and exact hands', () => {
    const pairs = expandRange('22+')
    expect(pairs).toHaveLength(13)
    expect(pairs).toContain('AA')
    expect(pairs).toContain('22')
    expect(pairs.every((code) => findHand(code)?.category === 'pair')).toBe(true)

    expect(sorted('ATs+')).toEqual(['AJs', 'AKs', 'AQs', 'ATs'])
    expect(sorted('ATo+')).toEqual(['AJo', 'AKo', 'AQo', 'ATo'])
    expect(expandRange('KQs')).toEqual(['KQs'])
  })

  it('expands dash ranges in either order', () => {
    expect(sorted('T9s-76s')).toEqual(['76s', '87s', '98s', 'T9s'])
    expect(sorted('76s-T9s')).toEqual(['76s', '87s', '98s', 'T9s'])
    expect(sorted('A5s-A2s')).toEqual(['A2s', 'A3s', 'A4s', 'A5s'])
    expect(sorted('99-22')).toEqual(['22', '33', '44', '55', '66', '77', '88', '99'])
  })

  it('rejects invalid or overlapping notation', () => {
    expect(expandRange('')).toEqual([])
    expect(() => expandRange('AKz')).toThrow(/invalid range token AKz/)
    expect(() => expandRange('KAs+')).toThrow(/canonical order/)
    expect(() => expandRange('AKs-AKo')).toThrow(/mixes suited and offsuit/)
    expect(() => expandRange('ATs+,AKs')).toThrow(/AKs is listed more than once/)
  })
})

describe('sample preflop charts', () => {
  it('assigns one legal action to each of the 169 hands in every situation', () => {
    expect(STRATEGY_ROWS).toHaveLength(SITUATIONS.length * 169)

    for (const situation of SITUATIONS) {
      const rows = rowsFor(situation.id)
      const hands = rows.map((row) => row.hand)
      expect(rows).toHaveLength(169)
      expect(new Set(hands).size).toBe(169)
      for (const row of rows) {
        expect(situation.actions).toContain(row.action)
      }
    }
  })

  it('folds UTG 72o and raises BTN AKs', () => {
    expect(actionFor('open:UTG', '72o')).toBe('Fold')
    expect(actionFor('open:BTN', 'AKs')).toBe('Raise')
  })

  it('keeps the published chart boundaries', () => {
    expect(actionFor('open:UTG', 'A9s')).toBe('Raise')
    expect(actionFor('open:UTG', 'A8s')).toBe('Fold')
    expect(actionFor('open:BTN', 'A2o')).toBe('Raise')
    expect(actionFor('open:BTN', '72o')).toBe('Fold')
    expect(actionFor('bb-vs-btn', 'AKs')).toBe('3-Bet')
    expect(actionFor('bb-vs-btn', '76s')).toBe('Call')
    expect(actionFor('bb-vs-btn', '72o')).toBe('Fold')
    expect(actionFor('btn-vs-3bet', 'AA')).toBe('4-Bet')
    expect(actionFor('btn-vs-3bet', 'AQs')).toBe('Call')
    expect(actionFor('btn-vs-3bet', '72o')).toBe('Fold')
  })

  it('widens opening ranges from UTG to the button', () => {
    expect(missingFrom('open:HJ', 'open:UTG')).toEqual([])
    expect(missingFrom('open:CO', 'open:HJ')).toEqual([])
    expect(missingFrom('open:SB', 'open:CO')).toEqual([])
    expect(missingFrom('open:BTN', 'open:SB')).toEqual([])
  })

  it('rejects a hand listed twice or an illegal action', () => {
    expect(() =>
      compileChart({
        situationId: 'open:BTN',
        groups: [
          { action: 'Raise', notation: 'AKs' },
          { action: 'Raise', notation: 'AKs' },
        ],
      }),
    ).toThrow(/AKs is listed more than once/)

    expect(() =>
      compileChart({
        situationId: 'open:UTG',
        groups: [{ action: 'Call', notation: 'AKs' }],
      }),
    ).toThrow(/Call is not a legal action/)
  })

  it('misses unknown hands and situations', () => {
    expect(actionFor('open:BTN', 'AKz')).toBeUndefined()
    expect(actionFor('open:BB', 'AKs')).toBeUndefined()
  })
})
