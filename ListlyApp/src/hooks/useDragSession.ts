import { useCallback, useReducer, useRef } from 'react';
import type { DragStartParams, SortableGridDragEndParams } from 'react-native-sortables';
import { listRepo } from '../database';
import { logError, runSafelyAsync, ERROR_SCOPE } from '../utils/errors';
import { resolvePinOnDrop } from '../utils/pinDrop';
import { moveWithinOrder } from '../utils/order';
import { readDragMeta } from '../utils/dragParams';
import type { Flag } from '../utils/flags';
import { ENTITY_KINDS, type EntityKind } from '../constants/types';

interface PinnableItem {
  id: number;
  pinned: Flag;
}

export type DragPhase = 'idle' | 'dragging' | 'dropping';
export type DragKind = EntityKind;

export interface DragSessionState {
  /** idle → dragging ↔ hovering (hover lives in the field) → dropping. */
  phase: DragPhase;
  kind: DragKind | null;
  /** The dragged list id; null for a collection drag. */
  itemId: number | null;
  hoverCollectionId: number | null;
  removeTargetActive: boolean;
  removeHover: boolean;
  /** A drop zone consumed the gesture: drag end must not reorder. */
  handledZoneDrop: boolean;
  /** A zone write is in flight; it refreshes when it settles. */
  pendingMove: boolean;
}

export const initialDragSession: DragSessionState = {
  phase: 'idle',
  kind: null,
  itemId: null,
  hoverCollectionId: null,
  removeTargetActive: false,
  removeHover: false,
  handledZoneDrop: false,
  pendingMove: false,
};

export type DragSessionAction =
  | { type: 'startList'; itemId: number; inCollectionDetail: boolean }
  | { type: 'startCollection' }
  | { type: 'zoneEnter'; collectionId: number }
  | { type: 'zoneLeave' }
  | { type: 'zoneDrop' }
  | { type: 'removeEnter' }
  | { type: 'removeLeave' }
  | { type: 'removeDrop' }
  | { type: 'moveSettled' }
  | { type: 'endDrag' }
  | { type: 'reset' };

function idleAfter(state: DragSessionState, nextPhase: DragPhase): DragSessionState {
  return {
    ...initialDragSession,
    phase: nextPhase,
    // A zone write survives the gesture: it still refreshes when it lands.
    pendingMove: state.pendingMove,
  };
}

export function dragSessionReducer(
  state: DragSessionState,
  action: DragSessionAction,
): DragSessionState {
  switch (action.type) {
    case 'startList':
      return {
        ...idleAfter(state, 'dragging'),
        kind: ENTITY_KINDS.list,
        itemId: action.itemId,
        removeTargetActive: action.inCollectionDetail,
      };
    case 'startCollection':
      return {
        ...idleAfter(state, 'dragging'),
        kind: ENTITY_KINDS.collection,
      };
    case 'zoneEnter':
      if (state.phase !== 'dragging' || state.kind !== ENTITY_KINDS.list) return state;
      return { ...state, hoverCollectionId: action.collectionId };
    case 'zoneLeave':
      return state.hoverCollectionId === null ? state : { ...state, hoverCollectionId: null };
    case 'zoneDrop':
      if (state.phase !== 'dragging' || state.kind !== ENTITY_KINDS.list || state.itemId === null) {
        return state;
      }
      return {
        ...state,
        phase: 'dropping',
        hoverCollectionId: null,
        handledZoneDrop: true,
        pendingMove: true,
      };
    case 'removeEnter':
      if (state.phase !== 'dragging' || state.kind !== ENTITY_KINDS.list) return state;
      return state.removeHover ? state : { ...state, removeHover: true };
    case 'removeLeave':
      return state.removeHover ? { ...state, removeHover: false } : state;
    case 'removeDrop':
      if (state.phase !== 'dragging' || state.kind !== ENTITY_KINDS.list || state.itemId === null) {
        return state;
      }
      return {
        ...state,
        phase: 'dropping',
        hoverCollectionId: null,
        removeHover: false,
        removeTargetActive: false,
        handledZoneDrop: true,
        pendingMove: true,
      };
    case 'moveSettled':
      return state.pendingMove ? { ...state, pendingMove: false } : state;
    case 'endDrag':
    case 'reset':
      return idleAfter(state, 'idle');
    default:
      return state;
  }
}

interface Options {
  refresh: () => Promise<boolean>;
  inCollectionDetail: boolean;
  items?: PinnableItem[];
}

/**
 * One state machine for list/collection drags: the sortable grids and the drop
 * zones dispatch transitions, while persistence and refresh stay here.
 *
 * `stateRef` mirrors the reducer synchronously because the library can fire
 * `onItemDrop` and then `onDragEnd` in the same tick: drag end must already see
 * the handled drop. It stays in sync because every transition goes through
 * `dispatchSync` (never the raw dispatch).
 */
export function useDragSession({ refresh, inCollectionDetail, items = [] }: Options) {
  const [state, dispatch] = useReducer(dragSessionReducer, initialDragSession);
  const stateRef = useRef<DragSessionState>(initialDragSession);

  const dispatchSync = useCallback((action: DragSessionAction) => {
    stateRef.current = dragSessionReducer(stateRef.current, action);
    dispatch(action);
  }, []);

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
      const current = stateRef.current;
      if (current.handledZoneDrop) {
        dispatchSync({ type: 'endDrag' });
        if (!current.pendingMove) void refresh();
        return;
      }
      if (current.hoverCollectionId !== null) {
        dispatchSync({ type: 'endDrag' });
        void refresh();
        return;
      }
      // A cross-boundary drop toggles the dragged item's pin (spec 021 "A2").
      // Requires valid drag metadata; otherwise fall back to a plain reorder.
      const meta = readDragMeta(params);
      const draggedId = meta ? meta.draggedId : current.itemId;
      const pin = meta ? resolvePinOnDrop(items, meta.fromIndex, meta.toIndex) : null;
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
    [refresh, items, dispatchSync],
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
  }, [dispatchSync, runPendingMove]);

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
    [dispatchSync, runPendingMove],
  );

  return {
    isDragging: state.phase !== 'idle',
    draggingId: state.kind === ENTITY_KINDS.list ? state.itemId : null,
    hoverCollectionId: state.hoverCollectionId,
    removeTargetActive: state.removeTargetActive,
    removeHover: state.removeHover,
    handleListsDragStart,
    handleCollectionsDragStart,
    handleListsDragEnd,
    handleListMove,
    handleActiveItemDropped,
    resetDragState,
    handleZoneEnter,
    handleZoneLeave,
    handleZoneDrop,
    handleRemoveZoneEnter,
    handleRemoveZoneLeave,
    handleRemoveZoneDrop,
  };
}
