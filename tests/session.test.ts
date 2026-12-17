import { describe, expect, it } from 'vitest'
import { rankSession, weakestBucket } from '../src/session/Session'
import type { Attempt } from '../src/session/attempts'

function attempt(hand: string, situation: Attempt['situation'], correct: boolean): Attempt {
  return { hand, situation, chosen: 'Fold', recommended: 'Fold', correct }
}

describe('session ranking', () => {
  it('returns empty rankings for an empty session', () => {
    expect(rankSession([])).toEqual({ byPosition: [], byCategory: [], bySituation: [] })
  })

  it('names the weakest position, category, and situation in a mixed session', () => {
    const attempts = [
      attempt('AKs', 'open:BTN', true),
      attempt('AKo', 'open:BTN', true),
      attempt('AA', 'open:UTG', false),
      attempt('KK', 'open:UTG', false),
      attempt('72o', 'bb-vs-btn', false),
      attempt('76s', 'bb-vs-btn', true),
    ]

    const ranking = rankSession(attempts)

    expect(ranking.byPosition.map((bucket) => [bucket.label, bucket.accuracy])).toEqual([
      ['UTG', 0],
      ['BB', 0.5],
      ['BTN', 1],
    ])
    expect(ranking.byCategory.map((bucket) => [bucket.label, bucket.accuracy])).toEqual([
      ['pair', 0],
      ['offsuit', 0.5],
      ['suited', 1],
    ])
    expect(ranking.bySituation.map((bucket) => bucket.label)).toEqual([
      'UTG, unopened pot',
      'BB facing a BTN raise',
      'BTN, unopened pot',
    ])
    expect(weakestBucket(ranking)?.label).toBe('UTG')
    expect(attempts).toHaveLength(6)
  })
})
