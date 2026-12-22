import { toFlag, type Flag } from './flags';

export type MoveDelta = -1 | 1;

export interface PinnableItem {
  id: number;
  pinned: Flag;
}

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
  delta: MoveDelta,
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

/** Applies an accessible move's order and optional pin change to a local order. */
export function applyAccessibleMove<T extends PinnableItem>(
  items: T[],
  ids: number[],
  movedId: number,
  pin: boolean | null,
): T[] {
  const byId = new Map(items.map(item => [item.id, item]));
  return ids
    .map(id => byId.get(id))
    .filter((item): item is T => Boolean(item))
    .map(item => (item.id === movedId && pin !== null ? { ...item, pinned: toFlag(pin) } : item));
}
