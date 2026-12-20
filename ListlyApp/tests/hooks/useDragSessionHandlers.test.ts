import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import {
  initialDragSession,
  type DragSessionState,
} from '../../src/hooks/dragSessionReducer';
import { useDragSessionHandlers } from '../../src/hooks/useDragSessionHandlers';

const { reorder, reorderFromDrag, moveToCollection, removeFromCollection } = vi.hoisted(() => ({
  reorder: vi.fn(async () => {}),
  reorderFromDrag: vi.fn(async () => {}),
  moveToCollection: vi.fn(async () => {}),
  removeFromCollection: vi.fn(async () => {}),
}));

vi.mock('../../src/database', () => ({
  listRepo: {
    reorder,
    reorderFromDrag,
    moveToCollection,
    removeFromCollection,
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
  inCollectionDetail = false,
  items = [] as { id: number; pinned: 0 | 1 }[],
  stateRef = { current: initialDragSession },
  dispatchSync = vi.fn(),
} = {}) {
  return {
    refresh,
    dispatchSync,
    stateRef,
    render: () => renderHook(() => useDragSessionHandlers({
      refresh,
      inCollectionDetail,
      items,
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

  it('dispatches start, zone, remove and reset actions', async () => {
    const { dispatchSync, render } = renderHandlers({ inCollectionDetail: true });
    const { result } = await render();

    await act(async () => {
      result.current.handleListsDragStart(dragStart('7'));
      result.current.handleCollectionsDragStart();
      result.current.handleZoneEnter(10);
      result.current.handleZoneLeave();
      result.current.handleRemoveZoneEnter();
      result.current.handleRemoveZoneLeave();
      result.current.handleActiveItemDropped();
      result.current.resetDragState();
    });

    expect(dispatchSync).toHaveBeenNthCalledWith(1, {
      type: 'startList',
      itemId: 7,
      inCollectionDetail: true,
    });
    expect(dispatchSync).toHaveBeenNthCalledWith(2, { type: 'startCollection' });
    expect(dispatchSync).toHaveBeenNthCalledWith(3, { type: 'zoneEnter', collectionId: 10 });
    expect(dispatchSync).toHaveBeenNthCalledWith(4, { type: 'zoneLeave' });
    expect(dispatchSync).toHaveBeenNthCalledWith(5, { type: 'removeEnter' });
    expect(dispatchSync).toHaveBeenNthCalledWith(6, { type: 'removeLeave' });
    expect(dispatchSync).toHaveBeenNthCalledWith(7, { type: 'reset' });
    expect(dispatchSync).toHaveBeenNthCalledWith(8, { type: 'reset' });
  });

  it('persists zone and remove drops, refreshes and settles, ignoring non-list drags', async () => {
    const stateRef = { current: state({ phase: 'dragging', kind: 'list', itemId: 5 }) };
    const { refresh, dispatchSync, render } = renderHandlers({ stateRef });
    const { result } = await render();

    await act(async () => {
      result.current.handleZoneDrop(10);
    });
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    expect(moveToCollection).toHaveBeenCalledWith(5, 10);
    expect(dispatchSync).toHaveBeenCalledWith({ type: 'zoneDrop' });
    expect(dispatchSync).toHaveBeenCalledWith({ type: 'moveSettled' });

    stateRef.current = state({ phase: 'dragging', kind: 'list', itemId: 7 });
    await act(async () => {
      result.current.handleRemoveZoneDrop();
    });
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(2));
    expect(removeFromCollection).toHaveBeenCalledWith(7);
    expect(dispatchSync).toHaveBeenCalledWith({ type: 'removeDrop' });

    moveToCollection.mockClear();
    removeFromCollection.mockClear();
    dispatchSync.mockClear();
    stateRef.current = state({ phase: 'dragging', kind: 'collection' });
    await act(async () => {
      result.current.handleZoneDrop(10);
      result.current.handleRemoveZoneDrop();
    });
    expect(moveToCollection).not.toHaveBeenCalled();
    expect(removeFromCollection).not.toHaveBeenCalled();
    expect(dispatchSync).not.toHaveBeenCalled();
  });

  it('handles plain reorder, handled zone-drop and hovered drag-end branches', async () => {
    const stateRef = { current: initialDragSession };
    const { refresh, dispatchSync, render } = renderHandlers({ stateRef });
    const { result } = await render();

    await act(async () => {
      result.current.handleListsDragEnd([3, 1, 2]);
    });
    await waitFor(() => expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' }));
    expect(reorder).toHaveBeenCalledWith([3, 1, 2]);
    expect(refresh).toHaveBeenCalled();

    reorder.mockClear();
    refresh.mockClear();
    dispatchSync.mockClear();
    stateRef.current = state({ handledZoneDrop: true, pendingMove: false });
    await act(async () => {
      result.current.handleListsDragEnd([5]);
    });
    expect(reorder).not.toHaveBeenCalled();
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' });

    refresh.mockClear();
    dispatchSync.mockClear();
    stateRef.current = state({ handledZoneDrop: true, pendingMove: true });
    await act(async () => {
      result.current.handleListsDragEnd([5]);
    });
    expect(reorder).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
    expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' });

    refresh.mockClear();
    dispatchSync.mockClear();
    stateRef.current = state({ hoverCollectionId: 10 });
    await act(async () => {
      result.current.handleListsDragEnd([5]);
    });
    expect(reorder).not.toHaveBeenCalled();
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(dispatchSync).toHaveBeenCalledWith({ type: 'endDrag' });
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

  it('moves accessibly at pin boundaries and settles/logs failed moves', async () => {
    const items = [{ id: 1, pinned: 0 as const }, { id: 2, pinned: 0 as const }];
    const stateRef = { current: initialDragSession };
    const { refresh, dispatchSync, render } = renderHandlers({ items, stateRef });
    const { result } = await render();

    await act(async () => {
      result.current.handleListMove(1, 1);
    });
    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(reorderFromDrag).toHaveBeenCalledWith([2, 1], 1, null);

    reorderFromDrag.mockClear();
    refresh.mockClear();
    await act(async () => {
      result.current.handleListMove(1, -1);
    });
    expect(reorderFromDrag).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();

    moveToCollection.mockRejectedValueOnce(new Error('boom'));
    refresh.mockClear();
    dispatchSync.mockClear();
    stateRef.current = state({ phase: 'dragging', kind: 'list', itemId: 5 });
    await act(async () => {
      result.current.handleZoneDrop(10);
    });
    await waitFor(() => expect(dispatchSync).toHaveBeenCalledWith({ type: 'moveSettled' }));
    expect(errorSpy).toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });
});
