import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useListDetailItems } from '../../src/hooks/useListDetailItems';
import type { Item } from '../../src/database/types';

function makeItem(id: number): Item {
  return {
    id,
    list_id: 7,
    name: `Item ${id}`,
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

describe('useListDetailItems', () => {
  it('uses cached rows and is ready immediately when the list is cached', async () => {
    const items = [makeItem(1)];
    const ensureListItems = vi.fn(async () => {});
    const { result } = await renderHook(() => useListDetailItems({
      listId: 7,
      itemsByListId: new Map([[7, items]]),
      ensureListItems,
      dataVersion: 0,
    }));

    expect(result.current.repoItems).toBe(items);
    expect(result.current.itemsReady).toBe(true);
    expect(ensureListItems).toHaveBeenCalledWith(7);
  });

  it('becomes ready after the uncached list fetch resolves', async () => {
    let finish: () => void = () => {};
    const ensureListItems = vi.fn(
      () => new Promise<void>(resolve => {
        finish = resolve;
      }),
    );
    const { result } = await renderHook(() => useListDetailItems({
      listId: 7,
      itemsByListId: new Map(),
      ensureListItems,
      dataVersion: 0,
    }));

    expect(result.current.itemsReady).toBe(false);
    expect(ensureListItems).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish();
      await Promise.resolve();
    });

    expect(result.current.itemsReady).toBe(true);
  });

  it('refetches when dataVersion changes and ignores a late resolution after unmount', async () => {
    const ensureListItems = vi.fn(async () => {});
    const { result, rerender, unmount } = await renderHook(
      ({ version }: { version: number }) => useListDetailItems({
        listId: 7,
        itemsByListId: new Map(),
        ensureListItems,
        dataVersion: version,
      }),
      { initialProps: { version: 0 } },
    );

    expect(ensureListItems).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(result.current.itemsReady).toBe(true));

    await rerender({ version: 1 });
    expect(ensureListItems).toHaveBeenCalledTimes(2);

    let finish: () => void = () => {};
    ensureListItems.mockImplementationOnce(
      () => new Promise<void>(resolve => {
        finish = resolve;
      }),
    );
    await rerender({ version: 2 });
    expect(ensureListItems).toHaveBeenCalledTimes(3);

    await act(async () => {
      unmount();
      finish();
      await Promise.resolve();
    });
  });
});
