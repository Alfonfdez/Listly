import { useCallback } from 'react';
import type { DragStartParams, SortableGridDragEndParams } from 'react-native-sortables';
import { listRepo } from '../database';
import { logError, runSafelyAsync, ERROR_SCOPE } from '../utils/errors';
import { resolvePinOnDrop } from '../utils/pinDrop';
import { moveWithinOrder } from '../utils/order';
import { resolveListDragEnd } from '../utils/listDragEnd';
import type { Flag } from '../utils/flags';
import { ENTITY_KINDS } from '../constants/types';
import type { DragSessionAction, DragSessionState } from './dragSessionReducer';

export interface PinnableItem {
  id: number;
  pinned: Flag;
}

interface Options {
  refresh: () => Promise<boolean>;
  inCollectionDetail: boolean;
  items: PinnableItem[];
  stateRef: { current: DragSessionState };
  dispatchSync: (action: DragSessionAction) => void;
}

/**
 * Drag start/end/move/zone handlers and their persistence side effects.
 * The reducer state and synchronous dispatch mirror stay in useDragSession.
 */
export function useDragSessionHandlers({
  refresh,
  inCollectionDetail,
  items,
  stateRef,
  dispatchSync,
}: Options) {
  const runPendingMove = useCallback(
    (move: Promise<void>) => {
      void move
        .then(() => {
          void refresh();
        })
        .catch(error => logError(ERROR_SCOPE.moveList, error))
        .finally(() => dispatchSync({ type: 'moveSettled' }));
    },
    [refresh, dispatchSync],
  );

  const resetDragState = useCallback(() => {
    dispatchSync({ type: 'reset' });
  }, [dispatchSync]);

  const handleListsDragStart = useCallback(
    (params: DragStartParams) => {
      dispatchSync({
        type: 'startList',
        itemId: Number(params.key),
        inCollectionDetail,
      });
    },
    [dispatchSync, inCollectionDetail],
  );

  const handleCollectionsDragStart = useCallback(() => {
    dispatchSync({ type: 'startCollection' });
  }, [dispatchSync]);

  const handleListsDragEnd = useCallback(
    (ids: number[], params?: SortableGridDragEndParams<PinnableItem>) => {
      const plan = resolveListDragEnd({ state: stateRef.current, params, items });
      if (plan.kind === 'zoneHandled') {
        dispatchSync({ type: 'endDrag' });
        if (plan.refresh) void refresh();
        return;
      }
      if (plan.kind === 'hover') {
        dispatchSync({ type: 'endDrag' });
        void refresh();
        return;
      }
      // A cross-boundary drop toggles the dragged item's pin (spec 021 "A2").
      // Requires valid drag metadata; otherwise fall back to a plain reorder.
      const { draggedId, pin } = plan;
      void (async () => {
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

  const handleRemoveZoneEnter = useCallback(() => {
    dispatchSync({ type: 'removeEnter' });
  }, [dispatchSync]);

  const handleRemoveZoneLeave = useCallback(() => {
    dispatchSync({ type: 'removeLeave' });
  }, [dispatchSync]);

  const handleRemoveZoneDrop = useCallback(() => {
    const current = stateRef.current;
    if (current.kind !== ENTITY_KINDS.list || current.itemId === null) return;
    const listId = current.itemId;
    dispatchSync({ type: 'removeDrop' });
    runPendingMove(listRepo.removeFromCollection(listId));
  }, [stateRef, dispatchSync, runPendingMove]);

  const handleZoneEnter = useCallback(
    (collectionId: number) => {
      dispatchSync({ type: 'zoneEnter', collectionId });
    },
    [dispatchSync],
  );

  const handleZoneLeave = useCallback(() => {
    dispatchSync({ type: 'zoneLeave' });
  }, [dispatchSync]);

  const handleZoneDrop = useCallback(
    (collectionId: number) => {
      const current = stateRef.current;
      if (current.kind !== ENTITY_KINDS.list || current.itemId === null) return;
      const listId = current.itemId;
      dispatchSync({ type: 'zoneDrop' });
      runPendingMove(listRepo.moveToCollection(listId, collectionId));
    },
    [stateRef, dispatchSync, runPendingMove],
  );

  return {
    resetDragState,
    handleListsDragStart,
    handleCollectionsDragStart,
    handleListsDragEnd,
    handleListMove,
    handleActiveItemDropped,
    handleZoneEnter,
    handleZoneLeave,
    handleZoneDrop,
    handleRemoveZoneEnter,
    handleRemoveZoneLeave,
    handleRemoveZoneDrop,
  };
}
