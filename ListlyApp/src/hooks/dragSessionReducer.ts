import { ENTITY_KINDS, type EntityKind } from '../constants/types';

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
