const LOAD_FACTOR = 0.75
const DEFAULT_CAPACITY = 8

interface Entry<T> {
  key: string
  value: T
  next: Entry<T> | null
}

/**
 * Polynomial hash, base 31, kept as an unsigned 32-bit integer.
 * Bucket selection is this value modulo the table capacity.
 */
export function hashString(key: string): number {
  let hash = 0
  for (let i = 0; i < key.length; i++) {
    hash = (Math.imul(hash, 31) + key.charCodeAt(i)) >>> 0
  }
  return hash
}

export function bucketIndex(key: string, capacity: number): number {
  return hashString(key) % capacity
}

function emptyBuckets<T>(capacity: number): Array<Entry<T> | null> {
  return Array.from({ length: capacity }, () => null)
}

/**
 * Separate-chaining hash table.
 * A lookup walks one chain and records how many nodes it examined in `lastProbeCount`.
 * The table doubles when the next insert would push size / capacity above 0.75.
 */
export class HashTable<T> {
  private buckets: Array<Entry<T> | null>
  private count = 0
  private probeCount = 0

  constructor(capacity = DEFAULT_CAPACITY) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new Error('capacity must be a positive integer')
    }
    this.buckets = emptyBuckets(capacity)
  }

  get size(): number {
    return this.count
  }

  get capacity(): number {
    return this.buckets.length
  }

  /** Nodes examined by the most recent `get`. An empty bucket is 0. */
  get lastProbeCount(): number {
    return this.probeCount
  }

  set(key: string, value: T): void {
    const existing = this.find(key)
    if (existing !== null) {
      existing.value = value
      return
    }

    if ((this.count + 1) / this.buckets.length > LOAD_FACTOR) {
      this.rehash(this.buckets.length * 2)
    }
    this.append(key, value)
  }

  get(key: string): T | undefined {
    let probes = 0
    let node = this.buckets[bucketIndex(key, this.buckets.length)] ?? null
    while (node !== null) {
      probes++
      if (node.key === key) {
        this.probeCount = probes
        return node.value
      }
      node = node.next
    }
    this.probeCount = probes
    return undefined
  }

  private find(key: string): Entry<T> | null {
    let node = this.buckets[bucketIndex(key, this.buckets.length)] ?? null
    while (node !== null) {
      if (node.key === key) return node
      node = node.next
    }
    return null
  }

  private append(key: string, value: T): void {
    const index = bucketIndex(key, this.buckets.length)
    const entry: Entry<T> = { key, value, next: null }
    const head = this.buckets[index]
    if (head == null) {
      this.buckets[index] = entry
    } else {
      let tail = head
      while (tail.next !== null) tail = tail.next
      tail.next = entry
    }
    this.count++
  }

  private rehash(capacity: number): void {
    const previous = this.buckets
    this.buckets = emptyBuckets(capacity)
    this.count = 0
    for (const head of previous) {
      let node = head
      while (node !== null) {
        this.append(node.key, node.value)
        node = node.next
      }
    }
  }
}
