import { ENTITY_KINDS, type EntityKind } from '../constants/types';

export type DragPhase = 'idle' | 'dragging';
export type DragKind = EntityKind;

export interface DragSessionState {
  phase: DragPhase;
  kind: DragKind | null;
  /** The dragged list id; null for a collection drag. */
  itemId: number | null;
}

export const initialDragSession: DragSessionState = {
  phase: 'idle',
  kind: null,
  itemId: null,
};

export type DragSessionAction =
  | { type: 'startList'; itemId: number }
  | { type: 'startCollection' }
  | { type: 'endDrag' }
  | { type: 'reset' };

export function dragSessionReducer(
  state: DragSessionState,
  action: DragSessionAction,
): DragSessionState {
  switch (action.type) {
    case 'startList':
      return { phase: 'dragging', kind: ENTITY_KINDS.list, itemId: action.itemId };
    case 'startCollection':
      return { phase: 'dragging', kind: ENTITY_KINDS.collection, itemId: null };
    case 'endDrag':
    case 'reset':
      return initialDragSession;
    default:
      return state;
  }
}
