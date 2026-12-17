import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { LIST_VIEW_MODES, type ListViewMode } from '../constants/types';
import { everyInSet } from './set';

export interface ListsSelectableState {
  selectableListIds: number[];
  selectableCollectionIds: number[];
  selectableCount: number;
  allSelected: boolean;
}

/** Visible selectable IDs and select-all state for the lists/collections view. */
export function resolveListsSelectable({
  mode,
  filteredLists,
  displayCollections,
  selectedIds,
  selectedCollectionIds,
}: {
  mode: ListViewMode;
  filteredLists: ListWithCounts[];
  displayCollections: CollectionWithCounts[];
  selectedIds: ReadonlySet<number>;
  selectedCollectionIds: ReadonlySet<number>;
}): ListsSelectableState {
  const selectableListIds = mode === LIST_VIEW_MODES.collections
    ? []
    : filteredLists.map(list => list.id);
  const selectableCollectionIds = mode === LIST_VIEW_MODES.home || mode === LIST_VIEW_MODES.collections
    ? displayCollections.map(collection => collection.id)
    : [];
  const selectableCount = selectableListIds.length + selectableCollectionIds.length;
  const allSelected = selectableCount > 0
    && everyInSet(selectedIds, selectableListIds)
    && everyInSet(selectedCollectionIds, selectableCollectionIds);
  return {
    selectableListIds,
    selectableCollectionIds,
    selectableCount,
    allSelected,
  };
}
