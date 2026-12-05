import type { ListWithCounts } from '../database/types';

/**
 * Lists that can receive a copy or a merge: every list except the current one
 * and the locked ones (spec 027 §5 — plaintext must never enter a vault).
 */
export function otherUnlockedLists(
  lists: ListWithCounts[],
  currentListId: number,
  lockedListIds: ReadonlySet<number>,
): ListWithCounts[] {
  return lists.filter(list => list.id !== currentListId && !lockedListIds.has(list.id));
}
