import { useCallback, useReducer, useRef } from 'react';
import { ENTITY_KINDS } from '../constants/types';
import type { CollectionWithCounts } from '../database/types';
import {
  dragSessionReducer,
  initialDragSession,
  type DragSessionAction,
  type DragSessionState,
} from './dragSessionReducer';
import type { PinnableItem } from '../utils/order';
import { useDragSessionHandlers } from './useDragSessionHandlers';

interface Options {
  refresh: () => Promise<boolean>;
  items?: PinnableItem[];
  collections?: CollectionWithCounts[];
}

/**
 * One state machine for list/collection drags: the sortable grids dispatch
 * transitions, while persistence and refresh stay in the handlers hook.
 *
 * `stateRef` mirrors the reducer synchronously so handlers always see the
 * latest transition; it stays in sync because every transition goes through
 * `dispatchSync` (never the raw dispatch).
 */
export function useDragSession({
  refresh,
  items = [],
  collections = [],
}: Options) {
  const [state, dispatch] = useReducer(dragSessionReducer, initialDragSession);
  const stateRef = useRef<DragSessionState>(initialDragSession);

  const dispatchSync = useCallback((action: DragSessionAction) => {
    stateRef.current = dragSessionReducer(stateRef.current, action);
    dispatch(action);
  }, []);

  const handlers = useDragSessionHandlers({
    refresh,
    items,
    collections,
    stateRef,
    dispatchSync,
  });

  return {
    isDragging: state.phase !== 'idle',
    draggingId: state.kind === ENTITY_KINDS.list ? state.itemId : null,
    ...handlers,
  };
}
