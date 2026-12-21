import { describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { useDragOrder } from '../../src/hooks/useDragOrder';
import type { Item } from '../../src/database/types';

function item(id: number): Item {
  return { id, list_id: 1, name: `Item ${id}`, checked: 0, note: null, position: id, created_at: 'x', updated_at: 'x', pictures: null, amount_minor: null, quantity: 0 };
}

function dragParams(data: Item[]) {
  return {
    data,
    key: String(data[0]?.id ?? ''),
    fromIndex: 0,
    toIndex: 0,
    indexToKey: data.map(i => String(i.id)),
    keyToIndex: {},
  };
}

describe('useDragOrder', () => {
  it('starts with the item order as given', async () => {
    const items = [item(1), item(2), item(3)];
    const { result } = await renderHook(() => useDragOrder(items, vi.fn()));
    expect(result.current.display).toEqual(items);
  });

  it('reorders on drag end and reports the new id order', async () => {
    const items = [item(1), item(2), item(3)];
    const onReorder = vi.fn();
    const { result } = await renderHook(() => useDragOrder(items, onReorder));

    await act(() => result.current.onDragEnd(dragParams([item(3), item(1), item(2)])));

    expect(onReorder).toHaveBeenCalledWith([3, 1, 2], expect.objectContaining({ data: expect.any(Array) }));
    expect(result.current.display.map(i => i.id)).toEqual([3, 1, 2]);
  });

  it('ignores a drag end that keeps the original order', async () => {
    const items = [item(1), item(2)];
    const onReorder = vi.fn();
    const { result } = await renderHook(() => useDragOrder(items, onReorder));

    await act(() => result.current.onDragEnd(dragParams([item(1), item(2)])));

    expect(onReorder).not.toHaveBeenCalled();
  });

  it('ignores a drag end whose item count differs', async () => {
    const items = [item(1), item(2)];
    const onReorder = vi.fn();
    const onNoReorder = vi.fn();
    const { result } = await renderHook(() => useDragOrder(items, onReorder, onNoReorder));

    await act(() => result.current.onDragEnd(dragParams([item(1)])));

    expect(onReorder).not.toHaveBeenCalled();
    expect(onNoReorder).toHaveBeenCalledTimes(1);
  });

  it('notifies when a drag ends with the unchanged order', async () => {
    const items = [item(1), item(2)];
    const onReorder = vi.fn();
    const onNoReorder = vi.fn();
    const { result } = await renderHook(() => useDragOrder(items, onReorder, onNoReorder));

    await act(() => result.current.onDragEnd(dragParams([item(1), item(2)])));

    expect(onReorder).not.toHaveBeenCalled();
    expect(onNoReorder).toHaveBeenCalledTimes(1);
  });

  it('drops a stale optimistic order when an item leaves the set (moved out)', async () => {
    const onReorder = vi.fn();
    const { result, rerender } = await renderHook(
      ({ items }: { items: Item[] }) => useDragOrder(items, onReorder),
      { initialProps: { items: [item(1), item(2), item(3)] } },
    );

    await act(() => result.current.onDragEnd(dragParams([item(3), item(1), item(2)])));
    expect(result.current.display.map(i => i.id)).toEqual([3, 1, 2]);

    // item 1 is dragged into a collection → it leaves the visible set
    await act(async () => {
      rerender({ items: [item(2), item(3)] });
    });

    expect(result.current.display.map(i => i.id)).toEqual([2, 3]);
  });

  it('drops the optimistic order when the write/refresh settles on the old order', async () => {
    let finish!: () => void;
    const onReorder = vi.fn(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const { result, rerender } = await renderHook(
      ({ items }: { items: Item[] }) => useDragOrder(items, onReorder),
      { initialProps: { items: [item(1), item(2), item(3)] } },
    );

    await act(() => result.current.onDragEnd(dragParams([item(3), item(1), item(2)])));
    expect(result.current.display.map(i => i.id)).toEqual([3, 1, 2]);

    // A failed reorder refresh returns the same stored order in a new array.
    await act(async () => {
      rerender({ items: [item(1), item(2), item(3)] });
    });
    expect(result.current.display.map(i => i.id)).toEqual([3, 1, 2]);

    await act(async () => {
      finish();
      await Promise.resolve();
    });

    expect(result.current.display.map(i => i.id)).toEqual([1, 2, 3]);
  });

  it('follows the incoming order when the sequence changes outside a drag (same set)', async () => {
    const onReorder = vi.fn();
    const { result, rerender } = await renderHook(
      ({ items }: { items: Item[] }) => useDragOrder(items, onReorder),
      { initialProps: { items: [item(1), item(2), item(3)] } },
    );

    // our own drag sets an optimistic order [3,1,2]
    await act(() => result.current.onDragEnd(dragParams([item(3), item(1), item(2)])));
    expect(result.current.display.map(i => i.id)).toEqual([3, 1, 2]);

    // an EXTERNAL reorder (e.g. pin floats 2 to the top) arrives via items
    await act(async () => {
      rerender({ items: [item(2), item(3), item(1)] });
    });

    // the stale optimistic order is dropped → display follows the new items
    expect(result.current.display.map(i => i.id)).toEqual([2, 3, 1]);
  });
});
