import { useCallback, useRef, useState } from 'react';
import { itemRepo } from '../database';
import type { Item } from '../database/types';
import { logError, ERROR_SCOPE } from '../utils/errors';

interface ItemCache {
  itemsByListId: Map<number, Item[]>;
  ensureListItems: (listId: number) => Promise<void>;
  clearListItemsCache: () => void;
  pruneLists: (listIds: ReadonlySet<number>) => void;
}

/**
 * On-demand per-list item cache. `ensureListItems` fills it and later calls
 * win; `pruneLists` drops rows for lists that no longer exist.
 */
export function useItemCache(): ItemCache {
  const [itemsByListId, setItemsByListId] = useState<Map<number, Item[]>>(new Map());
  // Monotonic across cache clears so an old in-flight fetch can never match a
  // newer fetch's sequence number after the per-list map is reset.
  const fetchSeq = useRef(0);
  // Guards against an older per-list fetch resolving after a newer one.
  const listFetchSeq = useRef<Map<number, number>>(new Map());

  const pruneLists = useCallback((listIds: ReadonlySet<number>) => {
    // Drop full item rows (and their photos) of lists that no longer exist.
    for (const listId of [...listFetchSeq.current.keys()]) {
      if (!listIds.has(listId)) listFetchSeq.current.delete(listId);
    }
    setItemsByListId(current => {
      if (current.size === 0) return current;
      let removed = false;
      const next = new Map<number, Item[]>();
      for (const [listId, rows] of current) {
        if (listIds.has(listId)) {
          next.set(listId, rows);
        } else {
          removed = true;
        }
      }
      return removed ? next : current;
    });
  }, []);

  const ensureListItems = useCallback(async (listId: number): Promise<void> => {
    const seq = fetchSeq.current + 1;
    fetchSeq.current = seq;
    listFetchSeq.current.set(listId, seq);
    try {
      const rows = await itemRepo.listByList(listId);
      if (listFetchSeq.current.get(listId) !== seq) return;
      setItemsByListId(current => {
        const next = new Map(current);
        next.set(listId, rows);
        return next;
      });
    } catch (error) {
      logError(ERROR_SCOPE.loadItems, error);
    }
  }, []);

  const clearListItemsCache = useCallback(() => {
    // Dropping the per-list entries makes any in-flight fetch stale; the
    // monotonic counter keeps later fetches from reusing its sequence number.
    listFetchSeq.current.clear();
    setItemsByListId(current => (current.size === 0 ? current : new Map()));
  }, []);

  return { itemsByListId, ensureListItems, clearListItemsCache, pruneLists };
}
