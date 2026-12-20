import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { initialDragSession, type DragSessionState } from '../../src/hooks/dragSessionReducer';
import { useDragZoneHandlers } from '../../src/hooks/useDragZoneHandlers';

const { moveToCollection, removeFromCollection } = vi.hoisted(() => ({
  moveToCollection: vi.fn(async () => {}),
  removeFromCollection: vi.fn(async () => {}),
}));

vi.mock('../../src/database', () => ({
  listRepo: {
    moveToCollection,
    removeFromCollection,
  },
}));

function state(patch: Partial<DragSessionState>): DragSessionState {
  return { ...initialDragSession, ...patch };
}

function renderHandlers({
  stateRef = { current: initialDragSession },
  dispatchSync = vi.fn(),
  runPendingMove = vi.fn(),
} = {}) {
  return {
    dispatchSync,
    runPendingMove,
    stateRef,
    render: () => renderHook(() => useDragZoneHandlers({ stateRef, dispatchSync, runPendingMove })),
  };
}

describe('useDragZoneHandlers', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it('dispatches collection drag start', async () => {
    const { dispatchSync, render } = renderHandlers();
    const { result } = await render();

    await act(async () => {
      result.current.handleCollectionsDragStart();
    });

    expect(dispatchSync).toHaveBeenCalledWith({ type: 'startCollection' });
  });

  it('dispatches zone enter and leave actions', async () => {
    const { dispatchSync, render } = renderHandlers();
    const { result } = await render();

    await act(async () => {
      result.current.handleZoneEnter(10);
      result.current.handleZoneLeave();
    });

    expect(dispatchSync).toHaveBeenNthCalledWith(1, { type: 'zoneEnter', collectionId: 10 });
    expect(dispatchSync).toHaveBeenNthCalledWith(2, { type: 'zoneLeave' });
  });

  it('dispatches remove zone enter and leave actions', async () => {
    const { dispatchSync, render } = renderHandlers();
    const { result } = await render();

    await act(async () => {
      result.current.handleRemoveZoneEnter();
      result.current.handleRemoveZoneLeave();
    });

    expect(dispatchSync).toHaveBeenNthCalledWith(1, { type: 'removeEnter' });
    expect(dispatchSync).toHaveBeenNthCalledWith(2, { type: 'removeLeave' });
  });

  it('persists a collection zone drop for a dragged list and ignores non-list drags', async () => {
    const stateRef = { current: state({ phase: 'dragging', kind: 'list', itemId: 5 }) };
    const { dispatchSync, runPendingMove, render } = renderHandlers({ stateRef });
    const { result } = await render();

    await act(async () => {
      result.current.handleZoneDrop(10);
    });

    expect(moveToCollection).toHaveBeenCalledWith(5, 10);
    expect(dispatchSync).toHaveBeenCalledWith({ type: 'zoneDrop' });
    expect(runPendingMove).toHaveBeenCalledWith(moveToCollection.mock.results[0].value);

    moveToCollection.mockClear();
    dispatchSync.mockClear();
    runPendingMove.mockClear();
    stateRef.current = state({ phase: 'dragging', kind: 'collection', itemId: 5 });
    await act(async () => {
      result.current.handleZoneDrop(10);
    });
    stateRef.current = state({ phase: 'dragging', kind: 'list', itemId: null });
    await act(async () => {
      result.current.handleZoneDrop(10);
    });

    expect(moveToCollection).not.toHaveBeenCalled();
    expect(dispatchSync).not.toHaveBeenCalled();
    expect(runPendingMove).not.toHaveBeenCalled();
  });

  it('persists a remove zone drop for a dragged list and ignores non-list drags', async () => {
    const stateRef = { current: state({ phase: 'dragging', kind: 'list', itemId: 7 }) };
    const { dispatchSync, runPendingMove, render } = renderHandlers({ stateRef });
    const { result } = await render();

    await act(async () => {
      result.current.handleRemoveZoneDrop();
    });

    expect(removeFromCollection).toHaveBeenCalledWith(7);
    expect(dispatchSync).toHaveBeenCalledWith({ type: 'removeDrop' });
    expect(runPendingMove).toHaveBeenCalledWith(removeFromCollection.mock.results[0].value);

    removeFromCollection.mockClear();
    dispatchSync.mockClear();
    runPendingMove.mockClear();
    stateRef.current = state({ phase: 'dragging', kind: 'collection', itemId: 7 });
    await act(async () => {
      result.current.handleRemoveZoneDrop();
    });
    stateRef.current = state({ phase: 'dragging', kind: 'list', itemId: null });
    await act(async () => {
      result.current.handleRemoveZoneDrop();
    });

    expect(removeFromCollection).not.toHaveBeenCalled();
    expect(dispatchSync).not.toHaveBeenCalled();
    expect(runPendingMove).not.toHaveBeenCalled();
  });
});
