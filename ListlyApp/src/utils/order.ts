export interface OrderMove {
  /** The full id order after the move (same length as the input). */
  ids: number[];
  fromIndex: number;
  toIndex: number;
}

/**
 * Moves one item by `delta` positions inside an ordered list. Returns `null`
 * when the item is unknown or already at that edge, so callers can simply skip
 * the write (and hide the accessibility action).
 */
export function moveWithinOrder<T extends { id: number }>(
  items: T[],
  id: number,
  delta: -1 | 1,
): OrderMove | null {
  const fromIndex = items.findIndex(item => item.id === id);
  if (fromIndex === -1) return null;
  const toIndex = fromIndex + delta;
  if (toIndex < 0 || toIndex >= items.length) return null;
  const ids = items.map(item => item.id);
  const [moved] = ids.splice(fromIndex, 1);
  ids.splice(toIndex, 0, moved);
  return { ids, fromIndex, toIndex };
}
