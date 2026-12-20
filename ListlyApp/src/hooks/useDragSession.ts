import { useCallback, useReducer, useRef } from 'react';
import { ENTITY_KINDS } from '../constants/types';
import {
  dragSessionReducer,
  initialDragSession,
  type DragSessionAction,
  type DragSessionState,
} from './dragSessionReducer';
import {
  useDragSessionHandlers,
  type PinnableItem,
} from './useDragSessionHandlers';

interface Options {
  refresh: () => Promise<boolean>;
  inCollectionDetail: boolean;
  items?: PinnableItem[];
}

/**
 * One state machine for list/collection drags: the sortable grids and the drop
 * zones dispatch transitions, while persistence and refresh stay in the
 * handlers hook.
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

  const handlers = useDragSessionHandlers({
    refresh,
    inCollectionDetail,
    items,
    stateRef,
    dispatchSync,
  });

  return {
    isDragging: state.phase !== 'idle',
    draggingId: state.kind === ENTITY_KINDS.list ? state.itemId : null,
    hoverCollectionId: state.hoverCollectionId,
    removeTargetActive: state.removeTargetActive,
    removeHover: state.removeHover,
    ...handlers,
  };
}
