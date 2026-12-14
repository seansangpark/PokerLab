import { describe, expect, it } from 'vitest'
import { findHand, HAND_MATRIX, STARTING_HANDS } from '../src/domain/hands'
import type { HandCategory } from '../src/domain/types'
import { findSituation, SITUATIONS } from '../src/domain/types'

function countCategory(category: HandCategory): number {
  return STARTING_HANDS.filter((hand) => hand.category === category).length
}

describe('starting hands', () => {
  it('lists 169 unique classes', () => {
    const codes = STARTING_HANDS.map((hand) => hand.code)
    expect(STARTING_HANDS).toHaveLength(169)
    expect(new Set(codes).size).toBe(169)
  })

  it('splits into 13 pairs, 78 suited, and 78 offsuit', () => {
    expect(countCategory('pair')).toBe(13)
    expect(countCategory('suited')).toBe(78)
    expect(countCategory('offsuit')).toBe(78)
  })

  it('classifies AKs, AKo, and AA', () => {
    expect(findHand('AKs')).toMatchObject({ category: 'suited', high: 'A', low: 'K' })
    expect(findHand('AKo')).toMatchObject({ category: 'offsuit', high: 'A', low: 'K' })
    expect(findHand('AA')).toMatchObject({ category: 'pair', high: 'A', low: 'A' })
  })

  it('keeps the low end of the matrix', () => {
    expect(findHand('22')?.category).toBe('pair')
    expect(findHand('32s')?.category).toBe('suited')
    expect(findHand('72o')?.category).toBe('offsuit')
  })

  it('rejects codes that are not a canonical class', () => {
    expect(findHand('AKz')).toBeUndefined()
    expect(findHand('AK')).toBeUndefined()
    expect(findHand('AAs')).toBeUndefined()
    expect(findHand('KAs')).toBeUndefined()
    expect(findHand('aa')).toBeUndefined()
  })

  it('lays the classes out as a 13×13 matrix', () => {
    expect(HAND_MATRIX).toHaveLength(13)
    expect(HAND_MATRIX.every((row) => row.length === 13)).toBe(true)
    expect(HAND_MATRIX[0]?.[0]?.code).toBe('AA')
    expect(HAND_MATRIX[0]?.[1]?.code).toBe('AKs')
    expect(HAND_MATRIX[1]?.[0]?.code).toBe('AKo')
    expect(HAND_MATRIX[12]?.[12]?.code).toBe('22')
  })
})

describe('situations', () => {
  it('covers the seven hero decisions and their legal actions', () => {
    expect(SITUATIONS.map((situation) => situation.id)).toEqual([
      'open:UTG',
      'open:HJ',
      'open:CO',
      'open:BTN',
      'open:SB',
      'bb-vs-btn',
      'btn-vs-3bet',
    ])

    for (const id of ['open:UTG', 'open:HJ', 'open:CO', 'open:BTN', 'open:SB']) {
      expect(findSituation(id)?.actions).toEqual(['Fold', 'Raise'])
    }

    expect(findSituation('bb-vs-btn')?.actions).toEqual(['Fold', 'Call', '3-Bet'])
    expect(findSituation('btn-vs-3bet')?.actions).toEqual(['Fold', 'Call', '4-Bet'])
    expect(findSituation('open:BB')).toBeUndefined()
  })
})
