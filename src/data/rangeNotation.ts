import { findHand, RANKS, type Rank } from '../domain/hands'

/**
 * PokerLab range notation.
 * `22+` is every pair from 22 through AA.
 * `ATs+` is ATs, AJs, AQs, and AKs: the same high card and every better kicker.
 * `ATo+` is the offsuit form of that pattern.
 * `KQs` is one hand.
 * `A5s-A2s` is the suited hands between those kickers.
 * `T9s-76s` is the suited connectors from 76s through T9s.
 * `22-99` is the pairs from 22 through 99.
 * Separate tokens with commas. A hand may appear only once.
 */

type Suitness = 's' | 'o'

interface ExactPair {
  kind: 'pair'
  rank: Rank
}

interface ExactHand {
  kind: 'hand'
  high: Rank
  low: Rank
  suffix: Suitness
}

type ExactHandToken = ExactPair | ExactHand

function parseRank(char: string): Rank {
  const rank = RANKS.find((candidate) => candidate === char)
  if (rank === undefined) throw new Error(`unknown rank ${char}`)
  return rank
}

function rankIndex(rank: Rank): number {
  return RANKS.indexOf(rank)
}

function ranksBetween(start: Rank, end: Rank): Rank[] {
  const left = rankIndex(start)
  const right = rankIndex(end)
  const from = Math.min(left, right)
  const to = Math.max(left, right)
  return RANKS.slice(from, to + 1)
}

function requireHand(code: string): string {
  const hand = findHand(code)
  if (hand === undefined) throw new Error(`range expanded to unknown hand ${code}`)
  return hand.code
}

function parseSuffix(value: string): Suitness {
  if (value === 's' || value === 'o') return value
  throw new Error(`invalid suffix ${value}`)
}

function parseExact(token: string): ExactHandToken {
  const pair = /^([AKQJT98765432])\1$/.exec(token)
  const pairRank = pair?.[1]
  if (pairRank !== undefined) return { kind: 'pair', rank: parseRank(pairRank) }

  const hand = /^([AKQJT98765432])([AKQJT98765432])([so])$/.exec(token)
  const highChar = hand?.[1]
  const lowChar = hand?.[2]
  const suffixChar = hand?.[3]
  if (highChar !== undefined && lowChar !== undefined && suffixChar !== undefined) {
    const high = parseRank(highChar)
    const low = parseRank(lowChar)
    if (rankIndex(high) >= rankIndex(low)) {
      throw new Error(`${token} is not in canonical order`)
    }
    return { kind: 'hand', high, low, suffix: parseSuffix(suffixChar) }
  }

  throw new Error(`invalid range token ${token}`)
}

function codeFor(token: ExactHandToken): string {
  if (token.kind === 'pair') return requireHand(`${token.rank}${token.rank}`)
  return requireHand(`${token.high}${token.low}${token.suffix}`)
}

function isConnector(token: ExactHand): boolean {
  return rankIndex(token.low) === rankIndex(token.high) + 1
}

function expandPairPlus(rank: Rank): string[] {
  const ace = RANKS[0]
  if (ace === undefined) throw new Error('rank table is empty')
  return ranksBetween(ace, rank).map((pairRank) => requireHand(`${pairRank}${pairRank}`))
}

function expandHandPlus(high: Rank, low: Rank, suffix: Suitness): string[] {
  if (rankIndex(high) >= rankIndex(low)) {
    throw new Error(`${high}${low}${suffix}+ is not in canonical order`)
  }

  const codes: string[] = []
  for (let index = rankIndex(high) + 1; index <= rankIndex(low); index++) {
    const kicker = RANKS[index]
    if (kicker === undefined) throw new Error('kicker is outside the rank table')
    codes.push(requireHand(`${high}${kicker}${suffix}`))
  }
  return codes
}

function expandDash(left: string, right: string): string[] {
  const start = parseExact(left)
  const end = parseExact(right)

  if (start.kind === 'pair' && end.kind === 'pair') {
    return ranksBetween(start.rank, end.rank).map((rank) => requireHand(`${rank}${rank}`))
  }

  if (start.kind !== 'hand' || end.kind !== 'hand') {
    throw new Error(`unsupported range ${left}-${right}`)
  }
  if (start.suffix !== end.suffix) {
    throw new Error(`${left}-${right} mixes suited and offsuit hands`)
  }

  if (start.high === end.high) {
    return ranksBetween(start.low, end.low).map((low) =>
      requireHand(`${start.high}${low}${start.suffix}`),
    )
  }

  if (isConnector(start) && isConnector(end)) {
    const from = Math.min(rankIndex(start.high), rankIndex(end.high))
    const to = Math.max(rankIndex(start.high), rankIndex(end.high))
    const codes: string[] = []
    for (let index = from; index <= to; index++) {
      const high = RANKS[index]
      const low = RANKS[index + 1]
      if (high === undefined || low === undefined) {
        throw new Error(`${left}-${right} runs off the end of the ranks`)
      }
      codes.push(requireHand(`${high}${low}${start.suffix}`))
    }
    return codes
  }

  throw new Error(`unsupported range ${left}-${right}`)
}

function expandToken(token: string): string[] {
  const dash = token.split('-')
  if (dash.length === 2) {
    const left = dash[0]
    const right = dash[1]
    if (left === undefined || right === undefined || left === '' || right === '') {
      throw new Error(`invalid range token ${token}`)
    }
    return expandDash(left, right)
  }
  if (dash.length > 2) throw new Error(`invalid range token ${token}`)

  const pairPlus = /^([AKQJT98765432])\1\+$/.exec(token)
  const pairRank = pairPlus?.[1]
  if (pairRank !== undefined) return expandPairPlus(parseRank(pairRank))

  const handPlus = /^([AKQJT98765432])([AKQJT98765432])([so])\+$/.exec(token)
  const highChar = handPlus?.[1]
  const lowChar = handPlus?.[2]
  const suffixChar = handPlus?.[3]
  if (highChar !== undefined && lowChar !== undefined && suffixChar !== undefined) {
    return expandHandPlus(parseRank(highChar), parseRank(lowChar), parseSuffix(suffixChar))
  }

  return [codeFor(parseExact(token))]
}

/** Expand a comma-separated range into canonical hand codes. */
export function expandRange(notation: string): string[] {
  const trimmed = notation.trim()
  if (trimmed === '') return []

  const tokens = trimmed.split(',').map((token) => token.trim())
  if (tokens.some((token) => token === '')) throw new Error('range has an empty entry')

  const seen = new Set<string>()
  const codes: string[] = []
  for (const token of tokens) {
    for (const code of expandToken(token)) {
      if (seen.has(code)) throw new Error(`${code} is listed more than once`)
      seen.add(code)
      codes.push(code)
    }
  }
  return codes
}
