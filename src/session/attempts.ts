import { reactive } from 'vue'
import { StrategyIndex } from '../algorithms/StrategyIndex'
import { STARTING_HANDS } from '../domain/hands'
import { findSituation, SITUATIONS, type Action, type Situation, type SituationId } from '../domain/types'

export interface Attempt {
  hand: string
  situation: SituationId
  chosen: Action
  recommended: Action
  correct: boolean
}

export interface Spot {
  hand: string
  situation: Situation
}

export const sessionAttempts = reactive<Attempt[]>([])

export function clearSession(): void {
  sessionAttempts.splice(0, sessionAttempts.length)
}

/** Pick a starting hand and a supported situation. `random` returns a value in [0, 1). */
export function dealSpot(random: () => number = Math.random): Spot {
  const hand = STARTING_HANDS[Math.floor(random() * STARTING_HANDS.length)]
  const situation = SITUATIONS[Math.floor(random() * SITUATIONS.length)]
  if (hand === undefined || situation === undefined) throw new Error('practice deck is empty')
  return { hand: hand.code, situation }
}

/**
 * Grade a choice with the hash table.
 * An unknown spot or an action that is not legal there is not recorded.
 */
export function gradeAttempt(
  index: StrategyIndex,
  situationId: SituationId,
  hand: string,
  chosen: Action,
): Attempt | undefined {
  const situation = findSituation(situationId)
  if (situation === undefined || !situation.actions.includes(chosen)) return undefined

  const recommended = index.hashLookup(situationId, hand).action
  if (recommended === undefined) return undefined

  return {
    hand,
    situation: situationId,
    chosen,
    recommended,
    correct: chosen === recommended,
  }
}

export function recordAttempt(attempt: Attempt): void {
  sessionAttempts.push(attempt)
}
