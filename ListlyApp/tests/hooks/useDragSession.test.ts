import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react-native';
import {
  dragSessionReducer,
  initialDragSession,
} from '../../src/hooks/dragSessionReducer';
import { useDragSession } from '../../src/hooks/useDragSession';

const { reorder, reorderFromDrag } = vi.hoisted(() => ({
  reorder: vi.fn(async () => {}),
  reorderFromDrag: vi.fn(async () => {}),
}));

vi.mock('../../src/database', () => ({
  listRepo: { reorder, reorderFromDrag },
}));

type Params = { key: string; fromIndex: number; indexToKey: string[]; keyToIndex: Record<string, number> };

function dragStart(key: string): Params {
  return { key, fromIndex: 0, indexToKey: [key], keyToIndex: {} };
}

describe('dragSessionReducer', () => {
  it('starts a list drag', () => {
    const dragging = dragSessionReducer(initialDragSession, {
      type: 'startList',
      itemId: 7,
    });

    expect(dragging).toEqual({ phase: 'dragging', kind: 'list', itemId: 7 });
  });

  it('starts a collection drag and clears the list id', () => {
    const dragging = dragSessionReducer(initialDragSession, { type: 'startCollection' });

    expect(dragging).toEqual({ phase: 'dragging', kind: 'collection', itemId: null });
  });

  it('returns to idle on endDrag and reset', () => {
    const dragging = dragSessionReducer(initialDragSession, { type: 'startList', itemId: 7 });
    expect(dragSessionReducer(dragging, { type: 'endDrag' })).toEqual(initialDragSession);
    expect(dragSessionReducer(dragging, { type: 'reset' })).toEqual(initialDragSession);
  });
});

describe('useDragSession', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it('reorders on drag end', async () => {
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() => useDragSession({ refresh }));

    await act(async () => {
      result.current.handleListsDragEnd([3, 1, 2]);
    });

    expect(reorder).toHaveBeenCalledWith([3, 1, 2]);
    expect(refresh).toHaveBeenCalled();
  });

  it('moves a list one slot with the same persistence as a drag', async () => {
    const refresh = vi.fn(async () => true);
    const items = [{ id: 1, pinned: 0 as const }, { id: 2, pinned: 0 as const }];
    const { result } = await renderHook(() => useDragSession({ refresh, items }));

    await act(async () => {
      result.current.handleListMove(1, 1);
    });

    expect(reorderFromDrag).toHaveBeenCalledWith([2, 1], 1, null);
    expect(refresh).toHaveBeenCalled();
  });

  it('does nothing when the accessible move is at the edge', async () => {
    const refresh = vi.fn(async () => true);
    const items = [{ id: 1, pinned: 0 as const }, { id: 2, pinned: 0 as const }];
    const { result } = await renderHook(() => useDragSession({ refresh, items }));

    await act(async () => {
      result.current.handleListMove(1, -1);
    });

    expect(reorderFromDrag).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('pins a list moved above the pinned block', async () => {
    const refresh = vi.fn(async () => true);
    const items = [{ id: 1, pinned: 1 as const }, { id: 2, pinned: 0 as const }];
    const { result } = await renderHook(() => useDragSession({ refresh, items }));

    await act(async () => {
      result.current.handleListMove(2, -1);
    });

    expect(reorderFromDrag).toHaveBeenCalledWith([2, 1], 2, true);
  });

  it('reports isDragging while a drag is active and clears it on drag end', async () => {
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() => useDragSession({ refresh }));

    expect(result.current.isDragging).toBe(false);

    await act(() => result.current.handleListsDragStart(dragStart('1')));
    expect(result.current.isDragging).toBe(true);

    await act(async () => {
      result.current.handleListsDragEnd([1, 2]);
    });
    expect(result.current.isDragging).toBe(false);
  });

  it('clears isDragging when the active item is dropped', async () => {
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() => useDragSession({ refresh }));

    await act(() => result.current.handleCollectionsDragStart());
    expect(result.current.isDragging).toBe(true);

    await act(() => result.current.handleActiveItemDropped());
    expect(result.current.isDragging).toBe(false);
    expect(reorder).not.toHaveBeenCalled();
  });

  it('reorderFromDrag with a pin when an unpinned list is dropped above the block', async () => {
    const items = [{ id: 1, pinned: 1 as const }, { id: 2, pinned: 0 as const }, { id: 3, pinned: 0 as const }];
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() => useDragSession({ refresh, items }));

    await act(async () => {
      result.current.handleListsDragEnd([2, 1, 3], {
        key: '2',
        fromIndex: 1,
        toIndex: 0,
        indexToKey: ['2', '1', '3'],
        keyToIndex: { 2: 0, 1: 1, 3: 2 },
        data: [items[1], items[0], items[2]],
      });
    });

    expect(reorderFromDrag).toHaveBeenCalledWith([2, 1, 3], 2, true);
    expect(reorder).not.toHaveBeenCalled();
  });

  it('reorderFromDrag with an unpin when a pinned list is dropped below the block', async () => {
    const items = [{ id: 1, pinned: 1 as const }, { id: 2, pinned: 0 as const }, { id: 3, pinned: 0 as const }];
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() => useDragSession({ refresh, items }));

    await act(async () => {
      result.current.handleListsDragEnd([2, 3, 1], {
        key: '1',
        fromIndex: 0,
        toIndex: 2,
        indexToKey: ['2', '3', '1'],
        keyToIndex: { 2: 0, 3: 1, 1: 2 },
        data: [items[1], items[2], items[0]],
      });
    });

    expect(reorderFromDrag).toHaveBeenCalledWith([2, 3, 1], 1, false);
  });

  it('falls back to a plain reorder when drag metadata is missing', async () => {
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() =>
      useDragSession({ refresh, items: [{ id: 1, pinned: 0 }] }));

    await act(async () => {
      result.current.handleListsDragEnd([2, 1]);
    });

    expect(reorder).toHaveBeenCalledWith([2, 1]);
    expect(reorderFromDrag).not.toHaveBeenCalled();
  });

  it('exposes draggingId during a drag and clears it after', async () => {
    const refresh = vi.fn(async () => true);
    const { result } = await renderHook(() =>
      useDragSession({ refresh, items: [{ id: 1, pinned: 0 }] }));

    await act(() => result.current.handleListsDragStart(dragStart('7')));
    expect(result.current.draggingId).toBe(7);

    await act(async () => {
      result.current.handleListsDragEnd([7]);
    });
    expect(result.current.draggingId).toBeNull();
  });
});
