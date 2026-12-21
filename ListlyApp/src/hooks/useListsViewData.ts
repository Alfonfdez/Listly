import { useMemo } from 'react';
import { filterCollectionsByQuery } from '../utils/collectionSearch';
import { filterListsByQuery } from '../utils/search';
import { resolveListsViewScope } from '../utils/listsViewScope';
import { resolvePinOnDrop } from '../utils/pinDrop';
import { moveWithinOrder } from '../utils/order';
import { type ListViewMode } from '../constants/types';
import { collectionRepo } from '../database';
import { runSafelyAsync, ERROR_SCOPE } from '../utils/errors';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';

interface Options {
  mode: ListViewMode;
  collectionId?: number;
  query: string;
  lists: ListWithCounts[];
  collections: CollectionWithCounts[];
  listsByCollectionId: Map<number, ListWithCounts[]>;
  baseLists: ListWithCounts[];
  itemNamesByListId: Map<number, string[]>;
  refresh: () => Promise<boolean>;
}

export function useListsViewData({
  mode,
  collectionId,
  query,
  lists,
  collections,
  listsByCollectionId,
  baseLists,
  itemNamesByListId,
  refresh,
}: Options) {
  const scopeLists = useMemo(
    () => resolveListsViewScope({
      mode,
      collectionId,
      listsByCollectionId,
      baseLists,
      lists,
    }),
    [mode, collectionId, listsByCollectionId, baseLists, lists],
  );

  const filteredLists = useMemo(
    () => filterListsByQuery(scopeLists, itemNamesByListId, query),
    [scopeLists, itemNamesByListId, query],
  );

  const filteredCollections = useMemo(
    () => filterCollectionsByQuery(collections, query),
    [collections, query],
  );

  const moveCollectionBy = useMemo(
    () => (id: number, delta: -1 | 1) => {
      const target = moveWithinOrder(filteredCollections, id, delta);
      if (!target) return;
      const pin = resolvePinOnDrop(filteredCollections, target.fromIndex, target.toIndex);
      void (async () => {
        await runSafelyAsync(
          collectionRepo.reorderFromDrag(target.ids, id, pin),
          ERROR_SCOPE.reorderCollections,
        );
        await refresh();
      })();
    },
    [refresh, filteredCollections],
  );

  return { scopeLists, filteredLists, filteredCollections, moveCollectionBy };
}
