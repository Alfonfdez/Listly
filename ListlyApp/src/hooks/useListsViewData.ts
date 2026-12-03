import { useMemo } from 'react';
import type { SortableGridDragEndParams } from 'react-native-sortables';
import { filterListsByQuery } from '../utils/search';
import { resolvePinOnDrop } from '../utils/pinDrop';
import { moveWithinOrder } from '../utils/order';
import { readDragMeta } from '../utils/dragParams';
import { LIST_VIEW_MODES, type ListViewMode } from '../constants/types';
import { collectionRepo } from '../database';
import { runSafelyAsync, ERROR_SCOPE } from '../utils/errors';
import { useDragOrder } from './useDragOrder';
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
  const scopeLists = useMemo(() => {
    if (mode === LIST_VIEW_MODES.collection && collectionId !== undefined) {
      return listsByCollectionId.get(collectionId) ?? [];
    }
    if (mode === LIST_VIEW_MODES.home) return baseLists;
    if (mode === LIST_VIEW_MODES.collections) return [];
    return lists;
  }, [mode, collectionId, listsByCollectionId, baseLists, lists]);

  const filteredLists = useMemo(
    () => filterListsByQuery(scopeLists, itemNamesByListId, query),
    [scopeLists, itemNamesByListId, query],
  );

  const filteredCollections = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return collections;
    return collections.filter(col => col.name.toLowerCase().includes(needle));
  }, [collections, query]);

  const { display: displayCollections, onDragEnd: handleCollectionsDragEnd } = useDragOrder(
    filteredCollections,
    useMemo(
      () => (ids: number[], params: SortableGridDragEndParams<CollectionWithCounts>) => {
        void (async () => {
          const meta = readDragMeta(params);
          if (meta) {
            const pin = resolvePinOnDrop(filteredCollections, meta.fromIndex, meta.toIndex);
            await runSafelyAsync(
              collectionRepo.reorderFromDrag(ids, meta.draggedId, pin),
              ERROR_SCOPE.reorderCollections,
            );
          } else {
            await runSafelyAsync(collectionRepo.reorder(ids), ERROR_SCOPE.reorderCollections);
          }
          await refresh();
        })();
      },
      [refresh, filteredCollections],
    ),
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

  return { scopeLists, filteredLists, filteredCollections, displayCollections, handleCollectionsDragEnd, moveCollectionBy };
}
