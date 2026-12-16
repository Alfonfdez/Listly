import { useMemo } from 'react';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { LIST_VIEW_MODES, type ListViewMode } from '../constants/types';
import { everyInSet } from '../utils/set';

interface Options {
  mode: ListViewMode;
  filteredLists: ListWithCounts[];
  displayCollections: CollectionWithCounts[];
  selectedIds: ReadonlySet<number>;
  selectedCollectionIds: ReadonlySet<number>;
}

/** Visible selectable IDs and select-all state for the lists/collections view. */
export function useListsSelectable({
  mode,
  filteredLists,
  displayCollections,
  selectedIds,
  selectedCollectionIds,
}: Options) {
  const selectableListIds = useMemo(
    () => (mode === LIST_VIEW_MODES.collections ? [] : filteredLists.map(list => list.id)),
    [mode, filteredLists],
  );
  const selectableCollectionIds = useMemo(
    () => (mode === LIST_VIEW_MODES.home || mode === LIST_VIEW_MODES.collections
      ? displayCollections.map(collection => collection.id)
      : []),
    [mode, displayCollections],
  );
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
