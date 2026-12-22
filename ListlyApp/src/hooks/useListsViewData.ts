import { useMemo } from 'react';
import { filterCollectionsByQuery } from '../utils/collectionSearch';
import { filterListsByQuery } from '../utils/search';
import { resolveListsViewScope } from '../utils/listsViewScope';
import type { ListViewMode } from '../constants/types';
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

  return { scopeLists, filteredLists, filteredCollections };
}
