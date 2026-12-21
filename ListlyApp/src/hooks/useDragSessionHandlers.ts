import { useCallback } from 'react';
import type { DragStartParams, SortableGridDragEndParams } from 'react-native-sortables';
import { collectionRepo, listRepo } from '../database';
import type { CollectionWithCounts } from '../database/types';
import { runSafelyAsync, ERROR_SCOPE } from '../utils/errors';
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
      // A cross-boundary drop toggles the dragged item's pin (spec 021 "A2").
      // Requires valid drag metadata; otherwise fall back to a plain reorder.
      const meta = readDragMeta(params);
      const draggedId = meta ? meta.draggedId : stateRef.current.itemId;
      const pin = meta ? resolvePinOnDrop(items, meta.fromIndex, meta.toIndex) : null;
      return (async () => {
        try {
          if (draggedId !== null) {
            await runSafelyAsync(
              listRepo.reorderFromDrag(ids, draggedId, pin),
              ERROR_SCOPE.reorderLists,
            );
          } else {
            await runSafelyAsync(listRepo.reorder(ids), ERROR_SCOPE.reorderLists);
          }
          await refresh();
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
          const meta = readDragMeta(params);
          if (meta) {
            const pin = resolvePinOnDrop(collections, meta.fromIndex, meta.toIndex);
            await runSafelyAsync(
              collectionRepo.reorderFromDrag(ids, meta.draggedId, pin),
              ERROR_SCOPE.reorderCollections,
            );
          } else {
            await runSafelyAsync(collectionRepo.reorder(ids), ERROR_SCOPE.reorderCollections);
          }
          await refresh();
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
      const target = moveWithinOrder(items, id, delta);
      if (!target) return;
      const pin = resolvePinOnDrop(items, target.fromIndex, target.toIndex);
      void (async () => {
        await runSafelyAsync(listRepo.reorderFromDrag(target.ids, id, pin), ERROR_SCOPE.reorderLists);
        await refresh();
      })();
    },
    [items, refresh],
  );

  return {
    resetDragState,
    handleListsDragStart,
    handleListsDragEnd,
    handleCollectionsDragStart,
    handleCollectionsDragEnd,
    handleListMove,
    handleActiveItemDropped,
  };
}
