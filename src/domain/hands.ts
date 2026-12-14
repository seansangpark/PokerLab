import type { HandCategory } from './types'

/** Ranks from ace down to deuce. Index 0 is the top of the range matrix. */
export const RANKS = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'] as const
export type Rank = (typeof RANKS)[number]

export interface HandClass {
  code: string
  category: HandCategory
  high: Rank
  low: Rank
}

function rankAt(index: number): Rank {
  const rank = RANKS[index]
  if (rank === undefined) {
    throw new Error(`rank index ${index} is outside RANKS`)
  }
  return rank
}

function handCode(high: Rank, low: Rank, category: HandCategory): string {
  if (category === 'pair') return `${high}${low}`
  return `${high}${low}${category === 'suited' ? 's' : 'o'}`
}

function createHand(high: Rank, low: Rank, category: HandCategory): HandClass {
  return { code: handCode(high, low, category), category, high, low }
}

/**
 * 13×13 matrix. Row and column indexes follow RANKS.
 * The diagonal is pairs, the upper triangle is suited, and the lower triangle is offsuit.
 * Offsuit cells still store the higher rank first, so row K / column A is AKo.
 */
function buildHandMatrix(): HandClass[][] {
  const matrix: HandClass[][] = []

  for (let row = 0; row < RANKS.length; row++) {
    const line: HandClass[] = []
    const rowRank = rankAt(row)

    for (let column = 0; column < RANKS.length; column++) {
      const columnRank = rankAt(column)

      if (row === column) {
        line.push(createHand(rowRank, columnRank, 'pair'))
      } else if (row < column) {
        line.push(createHand(rowRank, columnRank, 'suited'))
      } else {
        line.push(createHand(columnRank, rowRank, 'offsuit'))
      }
    }

    matrix.push(line)
  }

  return matrix
}

export const HAND_MATRIX: readonly (readonly HandClass[])[] = buildHandMatrix()

/** All 169 starting-hand classes, in matrix row-major order. */
export const STARTING_HANDS: readonly HandClass[] = HAND_MATRIX.flat()

/** Linear search of the starting-hand vector. n is STARTING_HANDS.length. */
export function findHand(code: string): HandClass | undefined {
  for (const hand of STARTING_HANDS) {
    if (hand.code === code) return hand
  }
  return undefined
}
