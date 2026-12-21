import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import { useListsDrag } from '../../src/hooks/useListsDrag';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

const {
  reorder,
  collectionReorder,
  collectionReorderFromDrag,
} = vi.hoisted(() => ({
  reorder: vi.fn(async () => {}),
  collectionReorder: vi.fn(async () => {}),
  collectionReorderFromDrag: vi.fn(async () => {}),
}));

vi.mock('../../src/database', () => ({
  listRepo: { reorder },
  collectionRepo: {
    reorder: collectionReorder,
    reorderFromDrag: collectionReorderFromDrag,
  },
}));

function list(id: number): ListWithCounts {
  return {
    id,
    name: `L${id}`,
    color: '#22D3EE',
    icon: 'cart-outline',
    collection_id: null,
    created_at: 'x',
    position: id,
    pinned: 0,
    kind: 'standard',
    total: 0,
    completed: 0,
  };
}

function collection(id: number): CollectionWithCounts {
  return {
    id,
    name: `C${id}`,
    color: '#A855F7',
    icon: 'albums-outline',
    created_at: 'x',
    position: id,
    pinned: 0,
    total: 0,
    completed: 0,
  };
}

type Params = { key: string; fromIndex: number; indexToKey: string[]; keyToIndex: Record<string, number> };

function dragStart(key: string): Params {
  return { key, fromIndex: 0, indexToKey: [key], keyToIndex: {} };
}

describe('useListsDrag', () => {
  beforeEach(() => vi.clearAllMocks());

  it('reorders lists on drag end', async () => {
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() =>
      useListsDrag({ refresh, filteredLists: [list(1), list(2)], filteredCollections: [] }));

    await act(async () => {
      result.current.handleDragEnd({ data: [list(2), list(1)] } as never);
    });

    expect(reorder).toHaveBeenCalledWith([2, 1]);
    expect(refresh).toHaveBeenCalled();
  });

  it('clears the drag session after collection reorder and unchanged drags', async () => {
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() =>
      useListsDrag({
        refresh,
        filteredLists: [list(1), list(2)],
        filteredCollections: [collection(10), collection(11)],
      }));

    await act(() => result.current.handleCollectionsDragStart());
    expect(result.current.isDragging).toBe(true);
    await act(async () => {
      result.current.handleCollectionsDragEnd({ data: [collection(11), collection(10)] } as never);
    });
    expect(collectionReorder).toHaveBeenCalledWith([11, 10]);
    expect(result.current.isDragging).toBe(false);

    collectionReorder.mockClear();
    await act(() => result.current.handleCollectionsDragStart());
    expect(result.current.isDragging).toBe(true);
    await act(async () => {
      result.current.handleCollectionsDragEnd({ data: [collection(10), collection(11)] } as never);
    });
    expect(collectionReorder).not.toHaveBeenCalled();
    expect(result.current.isDragging).toBe(false);

    await act(() => result.current.handleListsDragStart(dragStart('1')));
    expect(result.current.isDragging).toBe(true);
    await act(async () => {
      result.current.handleDragEnd({ data: [list(1), list(2)] } as never);
    });
    expect(result.current.isDragging).toBe(false);
  });

  it('exposes the collection accessible move through the drag surface', async () => {
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() =>
      useListsDrag({
        refresh,
        filteredLists: [],
        filteredCollections: [collection(10), collection(11)],
      }));

    await act(async () => {
      result.current.moveCollectionBy(10, 1);
    });

    expect(collectionReorderFromDrag).toHaveBeenCalledWith([11, 10], 10, null);
    expect(refresh).toHaveBeenCalled();
  });

  it('keeps the optimistic display order while the reorder is pending and falls back when it settles', async () => {
    let finish!: (value: boolean) => void;
    const refresh = vi.fn(() => new Promise<boolean>(resolve => {
      finish = resolve;
    }));
    const { result } = await renderHook(() =>
      useListsDrag({ refresh, filteredLists: [list(1), list(2)], filteredCollections: [] }));

    await act(async () => {
      result.current.handleDragEnd({ data: [list(2), list(1)] } as never);
    });

    expect(result.current.displayLists.map(l => l.id)).toEqual([2, 1]);

    await act(async () => {
      finish(true);
      await Promise.resolve();
    });
    expect(result.current.displayLists.map(l => l.id)).toEqual([1, 2]);
  });
});
