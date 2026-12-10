import { createContext, useEffect, useMemo, useCallback, useRef, useState, type ReactNode } from 'react';
import type { CollectionWithCounts, Item, ListWithCounts } from '../database/types';
import { autoMergeDuplicatePhotos, itemRepo } from '../database';
import { loadAppData } from '../database/repositories/appData';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { useRequiredContext } from '../hooks/useRequiredContext';

interface AppContextType {
  lists: ListWithCounts[];
  collections: CollectionWithCounts[];
  listsByCollectionId: Map<number, ListWithCounts[]>;
  baseLists: ListWithCounts[];
  /**
   * Item rows loaded on demand per list (list detail). `ensureListItems` fills
   * this cache; the refresh of lists/names does not clear it, so an open list
   * never flashes empty while it reloads.
   */
  itemsByListId: Map<number, Item[]>;
  /** Item names per list, for the global search (no photos or notes). */
  itemNamesByListId: Map<number, string[]>;
  lockedListIds: Set<number>;
  loading: boolean;
  /** Bumps on every successful load/refresh so screens can re-fetch their slice. */
  dataVersion: number;
  /** Loads one list's items into `itemsByListId`; later calls win. */
  ensureListItems: (listId: number) => Promise<void>;
  /**
   * Drops every cached item row (and photos). Call after import/reset so a
   * reused list id cannot show the previous install's items before a refetch.
   */
  clearListItemsCache: () => void;
  /** Reloads lists/collections/names; `false` means the read failed and the UI kept old data. */
  refresh: () => Promise<boolean>;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  return useRequiredContext(AppContext, 'useApp', 'AppProvider');
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lists, setLists] = useState<ListWithCounts[]>([]);
  const [collections, setCollections] = useState<CollectionWithCounts[]>([]);
  const [listsByCollectionId, setListsByCollectionId] = useState<Map<number, ListWithCounts[]>>(new Map());
  const [baseLists, setBaseLists] = useState<ListWithCounts[]>([]);
  const [itemsByListId, setItemsByListId] = useState<Map<number, Item[]>>(new Map());
  const [itemNamesByListId, setItemNamesByListId] = useState<Map<number, string[]>>(new Map());
  const [lockedListIds, setLockedListIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [dataVersion, setDataVersion] = useState(0);
  // Guards against an older per-list fetch resolving after a newer one.
  const listFetchSeq = useRef<Map<number, number>>(new Map());

  const applyData = useCallback((data: Awaited<ReturnType<typeof loadAppData>>) => {
    setLists(data.lists);
    setCollections(data.collections);
    setListsByCollectionId(data.listsByCollectionId);
    setBaseLists(data.baseLists);
    setItemNamesByListId(data.itemNamesByListId);
    setLockedListIds(data.lockedListIds);
    // Drop full item rows (and their photos) of lists that no longer exist.
    const listIds = new Set(data.lists.map(list => list.id));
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
    setDataVersion(version => version + 1);
  }, []);

  const ensureListItems = useCallback(async (listId: number): Promise<void> => {
    const seq = (listFetchSeq.current.get(listId) ?? 0) + 1;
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
    // Clearing the sequence map also makes any in-flight fetch land as stale.
    listFetchSeq.current.clear();
    setItemsByListId(current => (current.size === 0 ? current : new Map()));
  }, []);

  useEffect(() => {
    let active = true;
    async function initialLoad() {
      try {
        const data = await loadAppData();
        if (!active) return;
        applyData(data);
      } catch (error) {
        logError(ERROR_SCOPE.loadLists, error);
      } finally {
        if (active) setLoading(false);
      }
    }
    void initialLoad();
    return () => { active = false; };
  }, [applyData]);

  const refresh = useCallback(async (): Promise<boolean> => {
    try {
      applyData(await loadAppData());
      return true;
    } catch (error) {
      logError(ERROR_SCOPE.refreshLists, error);
      return false;
    }
  }, [applyData]);

  // Legacy photos may still be stored as separate copies; collapse them once
  // in the background so the user never has to run a cleanup.
  const dedupeStarted = useRef(false);
  useEffect(() => {
    if (loading || dedupeStarted.current) return;
    dedupeStarted.current = true;
    void (async () => {
      const result = await autoMergeDuplicatePhotos();
      if (result.files > 0) await refresh();
    })();
  }, [loading, refresh]);

  const value = useMemo(
    () => ({
      lists,
      collections,
      listsByCollectionId,
      baseLists,
      itemsByListId,
      itemNamesByListId,
      lockedListIds,
      loading,
      dataVersion,
      ensureListItems,
      clearListItemsCache,
      refresh,
    }),
    [
      lists,
      collections,
      listsByCollectionId,
      baseLists,
      itemsByListId,
      itemNamesByListId,
      lockedListIds,
      loading,
      dataVersion,
      ensureListItems,
      clearListItemsCache,
      refresh,
    ],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}
