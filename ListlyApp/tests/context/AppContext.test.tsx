import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AppProvider, useApp } from '../../src/context/AppContext';
import type { CollectionWithCounts, Item, ListWithCounts } from '../../src/database/types';
import type { AppData } from '../../src/database/repositories/appData';

const { loadAppData, listByList } = vi.hoisted(() => ({
  loadAppData: vi.fn(),
  listByList: vi.fn(),
}));

vi.mock('../../src/database/repositories/appData', () => ({ loadAppData }));

vi.mock('../../src/database', () => ({
  itemRepo: { listByList },
  autoMergeDuplicatePhotos: vi.fn(async () => ({ files: 0, freedBytes: 0 })),
}));

function list(id: number, name: string): ListWithCounts {
  return {
    id,
    name,
    color: '#22D3EE',
    icon: 'cart-outline',
    collection_id: null,
    created_at: 'x',
    position: 0,
    pinned: 0,
    kind: 'standard',
    total: 1,
    completed: 0,
  };
}

function collection(id: number, name: string): CollectionWithCounts {
  return {
    id,
    name,
    color: '#A855F7',
    icon: 'albums-outline',
    created_at: 'x',
    position: 0,
    pinned: 0,
    total: 1,
    completed: 0,
  };
}

function item(id: number, listId: number, name: string): Item {
  return {
    id,
    list_id: listId,
    name,
    checked: 0,
    note: null,
    position: id,
    created_at: 'x',
    updated_at: 'x',
    pictures: null,
    amount_minor: null,
    quantity: 0,
  };
}

function data(overrides: Partial<AppData> = {}): AppData {
  const groceries = list(1, 'Groceries');
  const shopping = collection(10, 'Shopping');
  return {
    lists: [groceries],
    collections: [shopping],
    listsByCollectionId: new Map([[10, [groceries]]]),
    baseLists: [groceries],
    itemNamesByListId: new Map([[1, ['Milk', 'Coffee beans']]]),
    lockedListIds: new Set([2]),
    ...overrides,
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function wrapper({ children }: { children: ReactNode }) {
  return <AppProvider>{children}</AppProvider>;
}

describe('AppContext', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    loadAppData.mockResolvedValue(data());
    listByList.mockResolvedValue([]);
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('loads the app data and exposes the derived sections', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.lists.map(l => l.name)).toEqual(['Groceries']);
    expect(result.current.collections.map(c => c.name)).toEqual(['Shopping']);
    expect(result.current.baseLists.map(l => l.id)).toEqual([1]);
    expect(result.current.listsByCollectionId.get(10)?.map(l => l.id)).toEqual([1]);
    expect(result.current.itemNamesByListId.get(1)).toEqual(['Milk', 'Coffee beans']);
    expect([...result.current.lockedListIds]).toEqual([2]);
    expect(result.current.dataVersion).toBe(1);
  });

  it('refreshes the data and bumps the version', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    loadAppData.mockResolvedValue(data({ lists: [list(1, 'Groceries'), list(2, 'Work')] }));
    await act(async () => {
      await expect(result.current.refresh()).resolves.toBe(true);
    });

    expect(result.current.lists.map(l => l.name)).toEqual(['Groceries', 'Work']);
    expect(result.current.dataVersion).toBe(2);
  });

  it('keeps newer refresh data when an older initial load resolves later', async () => {
    const initial = deferred<AppData>();
    const refreshed = deferred<AppData>();
    loadAppData
      .mockImplementationOnce(() => initial.promise)
      .mockImplementationOnce(() => refreshed.promise);
    const { result } = await renderHook(() => useApp(), { wrapper });

    let refreshPromise!: Promise<boolean>;
    await act(async () => {
      refreshPromise = result.current.refresh();
    });
    await act(async () => {
      refreshed.resolve(data({ lists: [list(1, 'Fresh')] }));
      await expect(refreshPromise).resolves.toBe(true);
    });
    await act(async () => {
      initial.resolve(data({ lists: [list(1, 'Stale')] }));
      await Promise.resolve();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.lists.map(l => l.name)).toEqual(['Fresh']);
  });

  it('lets the newest refresh win over an older slower refresh', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const first = deferred<AppData>();
    const second = deferred<AppData>();
    loadAppData
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise);
    let firstRefresh!: Promise<boolean>;
    let secondRefresh!: Promise<boolean>;
    await act(async () => {
      firstRefresh = result.current.refresh();
      secondRefresh = result.current.refresh();
    });
    await act(async () => {
      second.resolve(data({ lists: [list(1, 'Newer')] }));
      await expect(secondRefresh).resolves.toBe(true);
    });
    await act(async () => {
      first.resolve(data({ lists: [list(1, 'Older')] }));
      await expect(firstRefresh).resolves.toBe(true);
    });

    expect(result.current.lists.map(l => l.name)).toEqual(['Newer']);
    expect(result.current.dataVersion).toBe(2);
  });

  it('keeps the previous data when a refresh fails', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    loadAppData.mockRejectedValue(new Error('boom'));
    await act(async () => {
      await expect(result.current.refresh()).resolves.toBe(false);
    });

    expect(result.current.lists.map(l => l.name)).toEqual(['Groceries']);
    expect(result.current.dataVersion).toBe(1);
    expect(errorSpy).toHaveBeenCalled();
  });

  it('loads one list on demand and keeps it in the cache', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    listByList.mockResolvedValue([item(5, 1, 'Milk')]);
    await act(async () => {
      await result.current.ensureListItems(1);
    });

    expect(listByList).toHaveBeenCalledWith(1);
    expect(result.current.itemsByListId.get(1)?.map(i => i.name)).toEqual(['Milk']);
  });

  it('drops cached items for lists that no longer exist on refresh', async () => {
    loadAppData.mockResolvedValue(data({ lists: [list(1, 'Groceries'), list(2, 'Work')] }));
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    listByList
      .mockResolvedValueOnce([item(5, 1, 'Milk')])
      .mockResolvedValueOnce([item(6, 2, 'Task')]);
    await act(async () => {
      await result.current.ensureListItems(1);
      await result.current.ensureListItems(2);
    });
    expect(result.current.itemsByListId.size).toBe(2);

    loadAppData.mockResolvedValue(data({ lists: [list(1, 'Groceries')] }));
    await act(async () => {
      await result.current.refresh();
    });

    expect([...result.current.itemsByListId.keys()]).toEqual([1]);
  });

  it('clears every cached item row and refetches the list afterwards', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    listByList.mockResolvedValueOnce([item(5, 1, 'Milk')]);
    await act(async () => {
      await result.current.ensureListItems(1);
    });
    expect(result.current.itemsByListId.size).toBe(1);

    await act(async () => {
      result.current.clearListItemsCache();
    });
    expect(result.current.itemsByListId.size).toBe(0);

    listByList.mockResolvedValueOnce([item(9, 1, 'Imported')]);
    await act(async () => {
      await result.current.ensureListItems(1);
    });

    expect(listByList).toHaveBeenCalledTimes(2);
    expect(result.current.itemsByListId.get(1)?.map(i => i.name)).toEqual(['Imported']);
  });

  it('drops an in-flight read that was cleared by a cache invalidation', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const stale = deferred<Item[]>();
    listByList.mockImplementationOnce(() => stale.promise);

    let read: Promise<void> | undefined;
    await act(async () => {
      read = result.current.ensureListItems(1);
      result.current.clearListItemsCache();
    });
    await act(async () => {
      stale.resolve([item(5, 1, 'Stale')]);
      await read;
    });

    expect(result.current.itemsByListId.size).toBe(0);
  });

  it('lets a newer list read win over a slower older one', async () => {
    const { result } = await renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const first = deferred<Item[]>();
    const second = deferred<Item[]>();
    listByList
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise);

    const firstRead = result.current.ensureListItems(1);
    const secondRead = result.current.ensureListItems(1);

    await act(async () => {
      second.resolve([item(6, 1, 'Fresh')]);
      await secondRead;
    });
    await act(async () => {
      first.resolve([item(5, 1, 'Stale')]);
      await firstRead;
    });

    expect(result.current.itemsByListId.get(1)?.map(i => i.name)).toEqual(['Fresh']);
  });
});
