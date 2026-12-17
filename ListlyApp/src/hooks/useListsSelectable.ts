import { useMemo } from 'react';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import type { ListViewMode } from '../constants/types';
import { resolveListsSelectable } from '../utils/listsSelectable';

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
  return useMemo(
    () => resolveListsSelectable({
      mode,
      filteredLists,
      displayCollections,
      selectedIds,
      selectedCollectionIds,
    }),
    [mode, filteredLists, displayCollections, selectedIds, selectedCollectionIds],
  );
}
