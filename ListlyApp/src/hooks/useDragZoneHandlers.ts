import { useCallback } from 'react';
import { listRepo } from '../database';
import { ENTITY_KINDS } from '../constants/types';
import type { DragSessionAction, DragSessionState } from './dragSessionReducer';

interface Options {
  stateRef: { current: DragSessionState };
  dispatchSync: (action: DragSessionAction) => void;
  runPendingMove: (move: Promise<void>) => void;
}

/** Collection drag start and drop-zone/remove-zone handlers. */
export function useDragZoneHandlers({ stateRef, dispatchSync, runPendingMove }: Options) {
  const handleCollectionsDragStart = useCallback(() => {
    dispatchSync({ type: 'startCollection' });
  }, [dispatchSync]);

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
    handleCollectionsDragStart,
    handleZoneEnter,
    handleZoneLeave,
    handleZoneDrop,
    handleRemoveZoneEnter,
    handleRemoveZoneLeave,
    handleRemoveZoneDrop,
  };
}
