import { createContext, useEffect, useMemo, useCallback, useRef, useState, type ReactNode } from 'react';
import type { CollectionWithCounts, Item, ListWithCounts } from '../database/types';
import { autoMergeDuplicatePhotos } from '../database';
import { loadAppData } from '../database/repositories/appData';
import { logError, ERROR_SCOPE, type ErrorScope } from '../utils/errors';
import { useItemCache } from '../hooks/useItemCache';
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
  const [itemNamesByListId, setItemNamesByListId] = useState<Map<number, string[]>>(new Map());
  const [lockedListIds, setLockedListIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [dataVersion, setDataVersion] = useState(0);
  const { itemsByListId, ensureListItems, clearListItemsCache, pruneLists } = useItemCache();
  const loadSeq = useRef(0);
  const mountedRef = useRef(true);

  const applyData = useCallback((data: Awaited<ReturnType<typeof loadAppData>>) => {
    setLists(data.lists);
    setCollections(data.collections);
    setListsByCollectionId(data.listsByCollectionId);
    setBaseLists(data.baseLists);
    setItemNamesByListId(data.itemNamesByListId);
    setLockedListIds(data.lockedListIds);
    pruneLists(new Set(data.lists.map(list => list.id)));
    setDataVersion(version => version + 1);
  }, [pruneLists]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      loadSeq.current += 1;
    };
  }, []);

  const loadData = useCallback(async (scope: ErrorScope): Promise<boolean> => {
    const seq = loadSeq.current + 1;
    loadSeq.current = seq;
    try {
      const data = await loadAppData();
      if (!mountedRef.current || seq !== loadSeq.current) return true;
      applyData(data);
      setLoading(false);
      return true;
    } catch (error) {
      if (!mountedRef.current || seq !== loadSeq.current) return true;
      logError(scope, error);
      setLoading(false);
      return false;
    }
  }, [applyData]);

  useEffect(() => {
    void loadData(ERROR_SCOPE.loadLists);
  }, [loadData]);

  const refresh = useCallback(
    (): Promise<boolean> => loadData(ERROR_SCOPE.refreshLists),
    [loadData],
  );

  // Legacy photos may still be stored as separate copies; collapse them once
  // in the background so the user never has to run a cleanup.
  const dedupeStarted = useRef(false);
  useEffect(() => {
    if (loading || dedupeStarted.current) return undefined;
    dedupeStarted.current = true;
    let active = true;
    void (async () => {
      const result = await autoMergeDuplicatePhotos();
      if (active && result.files > 0) await refresh();
    })();
    return () => {
      active = false;
    };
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
