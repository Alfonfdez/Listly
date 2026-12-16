import { readDragMeta } from './dragParams';
import { resolvePinOnDrop } from './pinDrop';
import type { Flag } from './flags';

export interface ListDragEndState {
  handledZoneDrop: boolean;
  pendingMove: boolean;
  hoverCollectionId: number | null;
  itemId: number | null;
}

export interface PinnableItem {
  id: number;
  pinned: Flag;
}

export type ListDragEndPlan =
  | { kind: 'zoneHandled'; refresh: boolean }
  | { kind: 'hover' }
  | { kind: 'reorder'; draggedId: number | null; pin: boolean | null };

/** Decides whether a drag end is a handled zone drop, hover refresh or reorder. */
export function resolveListDragEnd({
  state,
  params,
  items,
}: {
  state: ListDragEndState;
  params?: Parameters<typeof readDragMeta>[0];
  items: PinnableItem[];
}): ListDragEndPlan {
  if (state.handledZoneDrop) {
    return { kind: 'zoneHandled', refresh: !state.pendingMove };
  }
  if (state.hoverCollectionId !== null) {
    return { kind: 'hover' };
  }
  const meta = readDragMeta(params);
  const draggedId = meta ? meta.draggedId : state.itemId;
  const pin = meta ? resolvePinOnDrop(items, meta.fromIndex, meta.toIndex) : null;
  return { kind: 'reorder', draggedId, pin };
}
