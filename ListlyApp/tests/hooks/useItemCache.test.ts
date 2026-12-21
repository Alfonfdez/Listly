import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useItemCache } from '../../src/hooks/useItemCache';
import type { Item } from '../../src/database/types';

const { listByList } = vi.hoisted(() => ({
  listByList: vi.fn(),
}));

vi.mock('../../src/database', () => ({
  itemRepo: { listByList },
}));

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

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useItemCache', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    listByList.mockResolvedValue([]);
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it('loads and caches rows per list and replaces rows on a later read', async () => {
    listByList
      .mockResolvedValueOnce([item(5, 1, 'Milk')])
      .mockResolvedValueOnce([item(6, 2, 'Task')])
      .mockResolvedValueOnce([item(7, 1, 'Fresh milk')]);
    const { result } = await renderHook(() => useItemCache());

    await act(async () => {
      await result.current.ensureListItems(1);
      await result.current.ensureListItems(2);
    });
    expect(listByList).toHaveBeenCalledWith(1);
    expect(listByList).toHaveBeenCalledWith(2);
    expect(result.current.itemsByListId.get(1)?.map(row => row.name)).toEqual(['Milk']);
    expect(result.current.itemsByListId.get(2)?.map(row => row.name)).toEqual(['Task']);

    await act(async () => {
      await result.current.ensureListItems(1);
    });
    expect(result.current.itemsByListId.get(1)?.map(row => row.name)).toEqual(['Fresh milk']);
    expect(result.current.itemsByListId.get(2)?.map(row => row.name)).toEqual(['Task']);
  });

  it('lets a newer list read win over a slower older one', async () => {
    const first = deferred<Item[]>();
    const second = deferred<Item[]>();
    listByList
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise);
    const { result } = await renderHook(() => useItemCache());

    let firstRead: Promise<void> | undefined;
    let secondRead: Promise<void> | undefined;
    await act(async () => {
      firstRead = result.current.ensureListItems(1);
      secondRead = result.current.ensureListItems(1);
      second.resolve([item(6, 1, 'Fresh')]);
      await secondRead;
    });
    await act(async () => {
      first.resolve([item(5, 1, 'Stale')]);
      await firstRead;
    });

    expect(result.current.itemsByListId.get(1)?.map(row => row.name)).toEqual(['Fresh']);
  });

  it('prunes cached rows for deleted lists and keeps surviving rows', async () => {
    listByList
      .mockResolvedValueOnce([item(5, 1, 'Milk')])
      .mockResolvedValueOnce([item(6, 2, 'Task')]);
    const { result } = await renderHook(() => useItemCache());
    await act(async () => {
      await result.current.ensureListItems(1);
      await result.current.ensureListItems(2);
    });

    await act(async () => {
      result.current.pruneLists(new Set([1]));
    });
    expect([...result.current.itemsByListId.keys()]).toEqual([1]);
    expect(result.current.itemsByListId.get(1)?.map(row => row.name)).toEqual(['Milk']);

    await act(async () => {
      result.current.pruneLists(new Set([1, 3]));
    });
    expect([...result.current.itemsByListId.keys()]).toEqual([1]);
  });

  it('clears the cache and invalidates an in-flight fetch before refetching', async () => {
    const stale = deferred<Item[]>();
    listByList
      .mockResolvedValueOnce([item(5, 1, 'Milk')])
      .mockImplementationOnce(() => stale.promise)
      .mockResolvedValueOnce([item(9, 1, 'Imported')]);
    const { result } = await renderHook(() => useItemCache());

    await act(async () => {
      await result.current.ensureListItems(1);
    });
    expect(result.current.itemsByListId.size).toBe(1);

    let read: Promise<void> | undefined;
    await act(async () => {
      read = result.current.ensureListItems(1);
      result.current.clearListItemsCache();
    });
    await act(async () => {
      stale.resolve([item(8, 1, 'Stale')]);
      await read;
    });
    expect(result.current.itemsByListId.size).toBe(0);

    await act(async () => {
      await result.current.ensureListItems(1);
    });
    expect(listByList).toHaveBeenCalledTimes(3);
    expect(result.current.itemsByListId.get(1)?.map(row => row.name)).toEqual(['Imported']);
  });

  it('keeps a new fetch after clear from being overwritten by an older in-flight fetch', async () => {
    const stale = deferred<Item[]>();
    const fresh = deferred<Item[]>();
    listByList
      .mockImplementationOnce(() => stale.promise)
      .mockImplementationOnce(() => fresh.promise);
    const { result } = await renderHook(() => useItemCache());

    let staleRead: Promise<void> | undefined;
    let freshRead: Promise<void> | undefined;
    await act(async () => {
      staleRead = result.current.ensureListItems(1);
      result.current.clearListItemsCache();
      freshRead = result.current.ensureListItems(1);
    });
    await act(async () => {
      fresh.resolve([item(9, 1, 'Imported')]);
      await freshRead;
    });
    await act(async () => {
      stale.resolve([item(8, 1, 'Stale')]);
      await staleRead;
    });

    expect(result.current.itemsByListId.get(1)?.map(row => row.name)).toEqual(['Imported']);
  });

  it('logs a failed list read and leaves the cache unchanged', async () => {
    listByList
      .mockResolvedValueOnce([item(5, 1, 'Milk')])
      .mockRejectedValueOnce(new Error('boom'));
    const { result } = await renderHook(() => useItemCache());

    await act(async () => {
      await result.current.ensureListItems(1);
    });
    await act(async () => {
      await result.current.ensureListItems(2);
    });

    expect([...result.current.itemsByListId.keys()]).toEqual([1]);
    expect(result.current.itemsByListId.get(1)?.map(row => row.name)).toEqual(['Milk']);
    expect(errorSpy).toHaveBeenCalled();
  });
});
