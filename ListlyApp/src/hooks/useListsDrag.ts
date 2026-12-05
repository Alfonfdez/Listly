import { useDragSession } from './useDragSession';
import { useDragOrder } from './useDragOrder';
import type { ListWithCounts } from '../database/types';

interface Options {
  refresh: () => Promise<boolean>;
  inCollectionDetail: boolean;
  filteredLists: ListWithCounts[];
}

export function useListsDrag({ refresh, inCollectionDetail, filteredLists }: Options) {
  const session = useDragSession({ refresh, inCollectionDetail, items: filteredLists });
  const { display: displayLists, onDragEnd: handleDragEnd } = useDragOrder(
    filteredLists,
    session.handleListsDragEnd,
  );

  return { displayLists, handleDragEnd, ...session };
}

/** The full drag surface a lists grid needs (see `ListsSections`). */
export type ListsDragHandlers = ReturnType<typeof useListsDrag>;
