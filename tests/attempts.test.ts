import { describe, expect, it } from 'vitest'
import { StrategyIndex } from '../src/algorithms/StrategyIndex'
import { STRATEGY_ROWS } from '../src/data/preflopRanges'
import { SITUATIONS } from '../src/domain/types'
import {
  clearSession,
  dealSpot,
  gradeAttempt,
  recordAttempt,
  sessionAttempts,
} from '../src/session/attempts'

const index = new StrategyIndex(STRATEGY_ROWS)

describe('practice attempts', () => {
  it('deals the first and last entries of the hand and situation vectors', () => {
    expect(dealSpot(() => 0)).toMatchObject({ hand: 'AA', situation: SITUATIONS[0] })

    const last = dealSpot(() => 0.999999)
    expect(last.hand).toBe('22')
    expect(last.situation.id).toBe('btn-vs-3bet')
  })

  it('records a correct button open of AKs', () => {
    clearSession()
    const attempt = gradeAttempt(index, 'open:BTN', 'AKs', 'Raise')

    expect(attempt).toEqual({
      hand: 'AKs',
      situation: 'open:BTN',
      chosen: 'Raise',
      recommended: 'Raise',
      correct: true,
    })

    if (attempt !== undefined) recordAttempt(attempt)
    expect(sessionAttempts).toHaveLength(1)
    clearSession()
  })

  it('records a miss and rejects an illegal or unknown answer', () => {
    const missed = gradeAttempt(index, 'open:BTN', 'AKs', 'Fold')
    expect(missed).toMatchObject({ recommended: 'Raise', correct: false })

    expect(gradeAttempt(index, 'open:UTG', 'AKs', 'Call')).toBeUndefined()
    expect(gradeAttempt(index, 'open:BTN', 'AKz', 'Fold')).toBeUndefined()
  })
})
