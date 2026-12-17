import { quickSort } from '../algorithms/QuickSort'
import { findHand } from '../domain/hands'
import { findSituation } from '../domain/types'
import type { Attempt } from './attempts'

export interface AccuracyBucket {
  label: string
  attempts: number
  correct: number
  accuracy: number
}

export interface SessionRanking {
  byPosition: AccuracyBucket[]
  byCategory: AccuracyBucket[]
  bySituation: AccuracyBucket[]
}

/** Lowest accuracy first. Equal accuracies are ordered by label. */
export function compareAccuracy(left: AccuracyBucket, right: AccuracyBucket): number {
  if (left.accuracy !== right.accuracy) return left.accuracy - right.accuracy
  if (left.label < right.label) return -1
  if (left.label > right.label) return 1
  return 0
}

function add(buckets: AccuracyBucket[], label: string, correct: boolean): void {
  for (const bucket of buckets) {
    if (bucket.label !== label) continue
    bucket.attempts++
    if (correct) bucket.correct++
    return
  }
  buckets.push({ label, attempts: 1, correct: correct ? 1 : 0, accuracy: 0 })
}

function finish(buckets: AccuracyBucket[]): AccuracyBucket[] {
  for (const bucket of buckets) {
    bucket.accuracy = bucket.correct / bucket.attempts
  }
  return quickSort(buckets, compareAccuracy)
}

/** The lowest-accuracy leader across position, hand category, and situation. */
export function weakestBucket(ranking: SessionRanking): AccuracyBucket | undefined {
  const leaders = [ranking.byPosition[0], ranking.byCategory[0], ranking.bySituation[0]]
  let weakest: AccuracyBucket | undefined
  for (const bucket of leaders) {
    if (bucket === undefined) continue
    if (weakest === undefined || compareAccuracy(bucket, weakest) < 0) weakest = bucket
  }
  return weakest
}

/** Group the attempt vector and rank each group from weakest to strongest. */
export function rankSession(attempts: readonly Attempt[]): SessionRanking {
  const byPosition: AccuracyBucket[] = []
  const byCategory: AccuracyBucket[] = []
  const bySituation: AccuracyBucket[] = []

  for (const attempt of attempts) {
    const situation = findSituation(attempt.situation)
    const hand = findHand(attempt.hand)
    if (situation === undefined || hand === undefined) continue
    add(byPosition, situation.position, attempt.correct)
    add(byCategory, hand.category, attempt.correct)
    add(bySituation, situation.label, attempt.correct)
  }

  return {
    byPosition: finish(byPosition),
    byCategory: finish(byCategory),
    bySituation: finish(bySituation),
  }
}
