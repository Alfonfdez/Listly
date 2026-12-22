import { useEffect, useMemo, useState } from 'react';
import type { Item } from '../database/types';

interface Options {
  listId: number;
  itemsByListId: Map<number, Item[]>;
  ensureListItems: (listId: number) => Promise<void>;
  dataVersion: number;
}

/** Per-list item readiness: reads the cache and fetches when needed/versioned. */
export function useListDetailItems({
  listId,
  itemsByListId,
  ensureListItems,
  dataVersion,
}: Options): { repoItems: Item[]; itemsReady: boolean } {
  const repoItems = useMemo(() => itemsByListId.get(listId) ?? [], [itemsByListId, listId]);
  // Items are loaded per list on demand; `dataVersion` re-fetches after any
  // mutation/refresh so the open list stays current without loading every list.
  const [loadedListId, setLoadedListId] = useState<number | null>(
    itemsByListId.has(listId) ? listId : null,
  );
  const itemsReady = loadedListId === listId || itemsByListId.has(listId);
  useEffect(() => {
    let active = true;
    void ensureListItems(listId).finally(() => {
      if (active) setLoadedListId(listId);
    });
    return () => { active = false; };
  }, [ensureListItems, listId, dataVersion]);

  return { repoItems, itemsReady };
}
