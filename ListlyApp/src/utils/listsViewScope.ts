import type { ListWithCounts } from '../database/types';
import { LIST_VIEW_MODES, type ListViewMode } from '../constants/types';

/** Mode-based list scope for the Home/Collections/Lists/Collection views. */
export function resolveListsViewScope({
  mode,
  collectionId,
  listsByCollectionId,
  baseLists,
  lists,
}: {
  mode: ListViewMode;
  collectionId?: number;
  listsByCollectionId: ReadonlyMap<number, ListWithCounts[]>;
  baseLists: ListWithCounts[];
  lists: ListWithCounts[];
}): ListWithCounts[] {
  if (mode === LIST_VIEW_MODES.collection && collectionId !== undefined) {
    return listsByCollectionId.get(collectionId) ?? [];
  }
  if (mode === LIST_VIEW_MODES.home) return baseLists;
  if (mode === LIST_VIEW_MODES.collections) return [];
  return lists;
}
