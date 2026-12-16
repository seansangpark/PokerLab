import { describe, expect, it } from 'vitest'
import { quickSort } from '../src/algorithms/QuickSort'
import { compareAccuracy, type AccuracyBucket } from '../src/session/Session'

function bucket(label: string, accuracy: number): AccuracyBucket {
  return { label, attempts: 2, correct: accuracy * 2, accuracy }
}

describe('quickSort', () => {
  it('leaves an empty list and a single bucket unchanged', () => {
    expect(quickSort<number>([], (left, right) => left - right)).toEqual([])
    const only = [bucket('BTN', 0.5)]
    expect(quickSort(only, compareAccuracy)).toEqual([bucket('BTN', 0.5)])
  })

  it('sorts a reversed list from lowest accuracy to highest', () => {
    const buckets = [bucket('BTN', 1), bucket('HJ', 0.5), bucket('UTG', 0)]
    expect(quickSort(buckets, compareAccuracy).map((item) => item.label)).toEqual([
      'UTG',
      'HJ',
      'BTN',
    ])
  })

  it('breaks equal accuracies by label and does not call Array sort', () => {
    const buckets = [bucket('suited', 0.5), bucket('offsuit', 0.5), bucket('pair', 0.5)]
    const original = Array.prototype.sort
    Array.prototype.sort = () => {
      throw new Error('Array.prototype.sort was called')
    }
    try {
      expect(quickSort(buckets, compareAccuracy).map((item) => item.label)).toEqual([
        'offsuit',
        'pair',
        'suited',
      ])
    } finally {
      Array.prototype.sort = original
    }
  })
})
