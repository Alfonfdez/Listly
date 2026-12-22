import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import {
  initialDragSession,
  type DragSessionState,
} from '../../src/hooks/dragSessionReducer';
import { useDragSessionHandlers } from '../../src/hooks/useDragSessionHandlers';

const {
  reorder,
  reorderFromDrag,
  collectionReorder,
  collectionReorderFromDrag,
} = vi.hoisted(() => ({
  reorder: vi.fn(async () => {}),
  reorderFromDrag: vi.fn(async () => {}),
  collectionReorder: vi.fn(async () => {}),
  collectionReorderFromDrag: vi.fn(async () => {}),
}));

vi.mock('../../src/database', () => ({
  listRepo: { reorder, reorderFromDrag },
  collectionRepo: {
    reorder: collectionReorder,
    reorderFromDrag: collectionReorderFromDrag,
  },
}));

type Params = { key: string; fromIndex: number; indexToKey: string[]; keyToIndex: Record<string, number> };

function dragStart(key: string): Params {
  return { key, fromIndex: 0, indexToKey: [key], keyToIndex: {} };
}

function state(patch: Partial<DragSessionState>): DragSessionState {
  return { ...initialDragSession, ...patch };
}

function renderHandlers({
  refresh = vi.fn(async () => true),
  items = [] as { id: number; pinned: 0 | 1 }[],
  collections = [] as { id: number; pinned: 0 | 1 }[],
  stateRef = { current: initialDragSession },
  dispatchSync = vi.fn(),
} = {}) {
  return {
    refresh,
    dispatchSync,
    stateRef,
    render: () => renderHook(() => useDragSessionHandlers({
      refresh,
      items,
      collections: collections as never,
      stateRef,
      dispatchSync,
    })),
  };
}

describe('useDragSessionHandlers', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it('dispatches start and reset actions', async () => {
    const { dispatchSync, render } = renderHandlers();
    const { result } = await render();

    await act(async () => {
      result.current.handleListsDragStart(dragStart('7'));
      result.current.handleCollectionsDragStart();
      result.current.handleActiveItemDropped();
      result.current.resetDragState();
    });

    expect(dispatchSync).toHaveBeenNthCalledWith(1, { type: 'startList', itemId: 7 });
    expect(dispatchSync).toHaveBeenNthCalledWith(2, { type: 'startCollection' });
    expect(dispatchSync).toHaveBeenNthCalledWith(3, { type: 'reset' });
    expect(dispatchSync).toHaveBeenNthCalledWith(4, { type: 'reset' });
  });

  it('reorders with computed pin metadata and falls back to plain reorder', async () => {
    const items = [
      { id: 1, pinned: 1 as const },
      { id: 2, pinned: 0 as const },
      { id: 3, pinned: 0 as const },
    ];
    const stateRef = { current: initialDragSession };
    const { dispatchSync, render } = renderHandlers({ items, stateRef });
    const { result } = await render();

    await act(async () => {
      result.current.handleListsDragEnd([2, 1, 3], {
        key: '2',
        fromIndex: 1,
        toIndex: 0,
        indexToKey: ['2', '1', '3'],
        keyToIndex: { 2: 0, 1: 1, 3: 2 },
        data: [items[1]!, items[0]!, items[2]!],
      });
    });
    await waitFor(() => expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' }));
    expect(reorderFromDrag).toHaveBeenLastCalledWith([2, 1, 3], 2, true);
    expect(reorder).not.toHaveBeenCalled();

    await act(async () => {
      result.current.handleListsDragEnd([2, 3, 1], {
        key: '1',
        fromIndex: 0,
        toIndex: 2,
        indexToKey: ['2', '3', '1'],
        keyToIndex: { 2: 0, 3: 1, 1: 2 },
        data: [items[1]!, items[2]!, items[0]!],
      });
    });
    await waitFor(() => expect(reorderFromDrag).toHaveBeenLastCalledWith([2, 3, 1], 1, false));

    reorderFromDrag.mockClear();
    await act(async () => {
      result.current.handleListsDragEnd([2, 1]);
    });
    await waitFor(() => expect(reorder).toHaveBeenCalledWith([2, 1]));
    expect(reorderFromDrag).not.toHaveBeenCalled();
  });

  it('uses the dragged list id from the session when drag metadata is missing', async () => {
    const stateRef = { current: state({ phase: 'dragging', kind: 'list', itemId: 5 }) };
    const { dispatchSync, render } = renderHandlers({ stateRef });
    const { result } = await render();

    await act(async () => {
      result.current.handleListsDragEnd([5, 2, 1]);
    });
    await waitFor(() => expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' }));
    expect(reorderFromDrag).toHaveBeenCalledWith([5, 2, 1], 5, null);
  });

  it('always clears the drag session even when a list reorder fails', async () => {
    reorder.mockRejectedValueOnce(new Error('boom'));
    const { dispatchSync, render } = renderHandlers();
    const { result } = await render();

    await act(async () => {
      result.current.handleListsDragEnd([2, 1]);
    });
    await waitFor(() => expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' }));
    expect(errorSpy).toHaveBeenCalled();
  });

  it('reorders collections with pin metadata and always clears the drag session', async () => {
    const collections = [
      { id: 10, pinned: 1 as const },
      { id: 11, pinned: 0 as const },
      { id: 12, pinned: 0 as const },
    ];
    const { refresh, dispatchSync, render } = renderHandlers({ collections });
    const { result } = await render();

    await act(async () => {
      result.current.handleCollectionsDragEnd([11, 10, 12], {
        key: '11',
        fromIndex: 1,
        toIndex: 0,
        indexToKey: ['11', '10', '12'],
        keyToIndex: { 11: 0, 10: 1, 12: 2 },
        data: [],
      } as never);
    });
    await waitFor(() => expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' }));
    expect(collectionReorderFromDrag).toHaveBeenCalledWith([11, 10, 12], 11, true);
    expect(collectionReorder).not.toHaveBeenCalled();
    expect(refresh).toHaveBeenCalled();

    collectionReorderFromDrag.mockClear();
    refresh.mockClear();
    dispatchSync.mockClear();
    await act(async () => {
      result.current.handleCollectionsDragEnd([12, 10, 11]);
    });
    await waitFor(() => expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' }));
    expect(collectionReorder).toHaveBeenCalledWith([12, 10, 11]);
    expect(refresh).toHaveBeenCalledTimes(1);

    collectionReorder.mockRejectedValueOnce(new Error('boom'));
    refresh.mockClear();
    dispatchSync.mockClear();
    await act(async () => {
      result.current.handleCollectionsDragEnd([11, 10, 12]);
    });
    await waitFor(() => expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' }));
    expect(errorSpy).toHaveBeenCalled();
  });

  it('moves accessibly at pin boundaries and settles/logs failed moves', async () => {
    const items = [{ id: 1, pinned: 0 as const }, { id: 2, pinned: 0 as const }];
    const stateRef = { current: initialDragSession };
    const { refresh, render } = renderHandlers({ items, stateRef });
    const { result } = await render();

    await act(async () => {
      result.current.handleListMove(1, -1);
    });
    expect(reorderFromDrag).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();

    await act(async () => {
      result.current.handleListMove(1, 1);
    });
    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(reorderFromDrag).toHaveBeenCalledWith([2, 1], 1, null);

    reorderFromDrag.mockClear();
    refresh.mockClear();
    reorderFromDrag.mockRejectedValueOnce(new Error('boom'));
    await act(async () => {
      result.current.handleListMove(1, -1);
    });
    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
  });

  it('moves collections accessibly at pin boundaries and logs failed moves', async () => {
    const collections = [{ id: 10, pinned: 0 as const }, { id: 11, pinned: 0 as const }];
    const { refresh, render } = renderHandlers({ collections });
    const { result } = await render();

    await act(async () => {
      result.current.handleCollectionMove(10, -1);
    });
    expect(collectionReorderFromDrag).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();

    await act(async () => {
      result.current.handleCollectionMove(10, 1);
    });
    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(collectionReorderFromDrag).toHaveBeenCalledWith([11, 10], 10, null);

    collectionReorderFromDrag.mockClear();
    refresh.mockClear();
    collectionReorderFromDrag.mockRejectedValueOnce(new Error('boom'));
    await act(async () => {
      result.current.handleCollectionMove(10, -1);
    });
    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
  });

  it('queues rapid accessible list moves against the latest order', async () => {
    const items = [1, 2, 3].map(id => ({ id, pinned: 0 as const }));
    const { refresh, render } = renderHandlers({ items });
    const { result } = await render();

    await act(async () => {
      result.current.handleListMove(1, 1);
      result.current.handleListMove(1, 1);
    });

    await waitFor(() => expect(reorderFromDrag).toHaveBeenCalledTimes(2));
    expect(reorderFromDrag).toHaveBeenNthCalledWith(1, [2, 1, 3], 1, null);
    expect(reorderFromDrag).toHaveBeenNthCalledWith(2, [2, 3, 1], 1, null);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('drops a queued accessible move that reaches the edge after earlier moves', async () => {
    const items = [{ id: 1, pinned: 0 as const }, { id: 2, pinned: 0 as const }];
    const { refresh, render } = renderHandlers({ items });
    const { result } = await render();

    await act(async () => {
      result.current.handleListMove(1, 1);
      result.current.handleListMove(1, 1);
    });
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(reorderFromDrag).toHaveBeenCalledTimes(1);
    expect(reorderFromDrag).toHaveBeenCalledWith([2, 1], 1, null);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('queues rapid accessible collection moves against the latest order', async () => {
    const collections = [10, 11, 12].map(id => ({ id, pinned: 0 as const }));
    const { refresh, render } = renderHandlers({ collections });
    const { result } = await render();

    await act(async () => {
      result.current.handleCollectionMove(10, 1);
      result.current.handleCollectionMove(10, 1);
    });

    await waitFor(() => expect(collectionReorderFromDrag).toHaveBeenCalledTimes(2));
    expect(collectionReorderFromDrag).toHaveBeenNthCalledWith(1, [11, 10, 12], 10, null);
    expect(collectionReorderFromDrag).toHaveBeenNthCalledWith(2, [11, 12, 10], 10, null);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('keeps processing accessible moves after a failed write', async () => {
    const items = [1, 2, 3].map(id => ({ id, pinned: 0 as const }));
    const { refresh, render } = renderHandlers({ items });
    const { result } = await render();
    reorderFromDrag.mockRejectedValueOnce(new Error('boom'));

    await act(async () => {
      result.current.handleListMove(1, 1);
      result.current.handleListMove(1, 1);
    });

    await waitFor(() => expect(reorderFromDrag).toHaveBeenCalledTimes(2));
    expect(errorSpy).toHaveBeenCalled();
    expect(reorderFromDrag).toHaveBeenNthCalledWith(1, [2, 1, 3], 1, null);
    expect(reorderFromDrag).toHaveBeenNthCalledWith(2, [2, 1, 3], 1, null);
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});
