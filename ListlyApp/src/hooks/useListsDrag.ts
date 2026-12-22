import { useDragSession } from './useDragSession';
import { useDragOrder } from './useDragOrder';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';

interface Options {
  refresh: () => Promise<boolean>;
  filteredLists: ListWithCounts[];
  filteredCollections: CollectionWithCounts[];
}

export function useListsDrag({
  refresh,
  filteredLists,
  filteredCollections,
}: Options) {
  const session = useDragSession({
    refresh,
    items: filteredLists,
    collections: filteredCollections,
  });
  const { display: displayLists, onDragEnd: handleDragEnd } = useDragOrder(
    filteredLists,
    session.handleListsDragEnd,
    session.resetDragState,
  );
  const { display: displayCollections, onDragEnd: handleCollectionsDragEnd } = useDragOrder(
    filteredCollections,
    session.handleCollectionsDragEnd,
    session.resetDragState,
  );

  return {
    ...session,
    displayLists,
    displayCollections,
    handleDragEnd,
    handleCollectionsDragEnd,
    moveCollectionBy: session.handleCollectionMove,
  };
}

/** The full drag surface a lists grid needs (see `ListsSections`). */
export type ListsDragHandlers = ReturnType<typeof useListsDrag>;
