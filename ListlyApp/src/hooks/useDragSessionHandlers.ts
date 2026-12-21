import { useCallback } from 'react';
import type { DragStartParams, SortableGridDragEndParams } from 'react-native-sortables';
import { collectionRepo, listRepo } from '../database';
import type { CollectionWithCounts } from '../database/types';
import { runSafelyAsync, ERROR_SCOPE, type ErrorScope } from '../utils/errors';
import { readDragMeta } from '../utils/dragParams';
import { resolvePinOnDrop } from '../utils/pinDrop';
import { moveWithinOrder } from '../utils/order';
import type { Flag } from '../utils/flags';
import type { DragSessionAction, DragSessionState } from './dragSessionReducer';

export interface PinnableItem {
  id: number;
  pinned: Flag;
}

interface Options {
  refresh: () => Promise<boolean>;
  items: PinnableItem[];
  collections: CollectionWithCounts[];
  stateRef: { current: DragSessionState };
  dispatchSync: (action: DragSessionAction) => void;
}

type Reorder = (ids: number[]) => Promise<unknown>;
type ReorderFromDrag = (ids: number[], draggedId: number, pin: boolean | null) => Promise<unknown>;

interface PersistDragReorderOptions<T extends PinnableItem> {
  ids: number[];
  params?: SortableGridDragEndParams<T>;
  items: T[];
  fallbackDraggedId: number | null;
  reorder: Reorder;
  reorderFromDrag: ReorderFromDrag;
  scope: ErrorScope;
  refresh: () => Promise<boolean>;
}

async function persistDragReorder<T extends PinnableItem>({
  ids,
  params,
  items,
  fallbackDraggedId,
  reorder,
  reorderFromDrag,
  scope,
  refresh,
}: PersistDragReorderOptions<T>): Promise<void> {
  // A cross-boundary drop toggles the dragged item's pin (spec 021 "A2").
  // Requires valid drag metadata; otherwise fall back to a plain reorder.
  const meta = readDragMeta(params);
  const draggedId = meta ? meta.draggedId : fallbackDraggedId;
  const pin = meta ? resolvePinOnDrop(items, meta.fromIndex, meta.toIndex) : null;
  if (draggedId !== null) {
    await runSafelyAsync(reorderFromDrag(ids, draggedId, pin), scope);
  } else {
    await runSafelyAsync(reorder(ids), scope);
  }
  await refresh();
}

interface PersistAccessibleMoveOptions<T extends PinnableItem> {
  items: T[];
  id: number;
  delta: -1 | 1;
  reorderFromDrag: ReorderFromDrag;
  scope: ErrorScope;
  refresh: () => Promise<boolean>;
}

function persistAccessibleMove<T extends PinnableItem>({
  items,
  id,
  delta,
  reorderFromDrag,
  scope,
  refresh,
}: PersistAccessibleMoveOptions<T>): void {
  const target = moveWithinOrder(items, id, delta);
  if (!target) return;
  const pin = resolvePinOnDrop(items, target.fromIndex, target.toIndex);
  void (async () => {
    await runSafelyAsync(reorderFromDrag(target.ids, id, pin), scope);
    await refresh();
  })();
}

/**
 * Drag start/end/move handlers and their persistence side effects.
 * The reducer state and synchronous dispatch mirror stay in useDragSession.
 */
export function useDragSessionHandlers({
  refresh,
  items,
  collections,
  stateRef,
  dispatchSync,
}: Options) {
  const resetDragState = useCallback(() => {
    dispatchSync({ type: 'reset' });
  }, [dispatchSync]);

  const handleListsDragStart = useCallback(
    (params: DragStartParams) => {
      dispatchSync({
        type: 'startList',
        itemId: Number(params.key),
      });
    },
    [dispatchSync],
  );

  const handleCollectionsDragStart = useCallback(() => {
    dispatchSync({ type: 'startCollection' });
  }, [dispatchSync]);

  const handleListsDragEnd = useCallback(
    (ids: number[], params?: SortableGridDragEndParams<PinnableItem>) => {
      return (async () => {
        try {
          await persistDragReorder({
            ids,
            params,
            items,
            fallbackDraggedId: stateRef.current.itemId,
            reorder: listRepo.reorder,
            reorderFromDrag: listRepo.reorderFromDrag,
            scope: ERROR_SCOPE.reorderLists,
            refresh,
          });
        } finally {
          // Clear only after the reorder + refresh resolve, so the grid's frozen
          // key adopts the new order once the data is consistent (no race).
          dispatchSync({ type: 'endDrag' });
        }
      })();
    },
    [refresh, items, stateRef, dispatchSync],
  );

  const handleCollectionsDragEnd = useCallback(
    (ids: number[], params?: SortableGridDragEndParams<CollectionWithCounts>) => {
      return (async () => {
        try {
          await persistDragReorder({
            ids,
            params,
            items: collections,
            fallbackDraggedId: null,
            reorder: collectionRepo.reorder,
            reorderFromDrag: collectionRepo.reorderFromDrag,
            scope: ERROR_SCOPE.reorderCollections,
            refresh,
          });
        } finally {
          dispatchSync({ type: 'endDrag' });
        }
      })();
    },
    [collections, refresh, dispatchSync],
  );

  // The library does not always fire `onDragEnd` (e.g. a long-press released
  // without a completed reorder). This drop signal clears the drag UI outright.
  const handleActiveItemDropped = useCallback(() => {
    resetDragState();
  }, [resetDragState]);

  /**
   * Screen-reader reorder: same persistence as a drag (order + pin boundary)
   * without the gesture. `null` from `moveWithinOrder` means the item is already
   * at that edge, so nothing is written.
   */
  const handleListMove = useCallback(
    (id: number, delta: -1 | 1) => {
      persistAccessibleMove({
        items,
        id,
        delta,
        reorderFromDrag: listRepo.reorderFromDrag,
        scope: ERROR_SCOPE.reorderLists,
        refresh,
      });
    },
    [items, refresh],
  );

  const handleCollectionMove = useCallback(
    (id: number, delta: -1 | 1) => {
      persistAccessibleMove({
        items: collections,
        id,
        delta,
        reorderFromDrag: collectionRepo.reorderFromDrag,
        scope: ERROR_SCOPE.reorderCollections,
        refresh,
      });
    },
    [collections, refresh],
  );

  return {
    resetDragState,
    handleListsDragStart,
    handleListsDragEnd,
    handleCollectionsDragStart,
    handleCollectionsDragEnd,
    handleListMove,
    handleCollectionMove,
    handleActiveItemDropped,
  };
}
