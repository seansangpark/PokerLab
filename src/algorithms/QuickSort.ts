/**
 * In-place quicksort. The last element is the pivot.
 * Average time is O(k log k). A pivot that is always the extreme value is O(k²).
 * k is the number of items. This does not call Array.prototype.sort.
 */
export function quickSort<T>(items: T[], compare: (left: T, right: T) => number): T[] {
  sortRange(items, 0, items.length - 1, compare)
  return items
}

function sortRange<T>(
  items: T[],
  low: number,
  high: number,
  compare: (left: T, right: T) => number,
): void {
  if (low >= high) return
  const pivot = partition(items, low, high, compare)
  sortRange(items, low, pivot - 1, compare)
  sortRange(items, pivot + 1, high, compare)
}

function partition<T>(
  items: T[],
  low: number,
  high: number,
  compare: (left: T, right: T) => number,
): number {
  const pivot = items[high]
  if (pivot === undefined) return high

  let store = low
  for (let index = low; index < high; index++) {
    const current = items[index]
    if (current !== undefined && compare(current, pivot) < 0) {
      swap(items, index, store)
      store++
    }
  }
  swap(items, store, high)
  return store
}

function swap<T>(items: T[], left: number, right: number): void {
  const fromLeft = items[left]
  const fromRight = items[right]
  if (fromLeft === undefined || fromRight === undefined) return
  items[left] = fromRight
  items[right] = fromLeft
}
