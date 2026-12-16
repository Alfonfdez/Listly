import { describe, expect, it } from 'vitest';
import {
  resolveListDragEnd,
  type ListDragEndState,
  type PinnableItem,
} from '../../src/utils/listDragEnd';

function state(overrides: Partial<ListDragEndState> = {}): ListDragEndState {
  return {
    handledZoneDrop: false,
    pendingMove: false,
    hoverCollectionId: null,
    itemId: null,
    ...overrides,
  };
}

const ITEMS: PinnableItem[] = [
  { id: 1, pinned: 1 },
  { id: 2, pinned: 0 },
];

describe('resolveListDragEnd', () => {
  it('returns a zone-handled plan without refresh while a move is pending', () => {
    expect(resolveListDragEnd({
      state: state({ handledZoneDrop: true, pendingMove: true, hoverCollectionId: 10 }),
      items: ITEMS,
    })).toEqual({ kind: 'zoneHandled', refresh: false });
  });

  it('returns a zone-handled plan with refresh once the move settled', () => {
    expect(resolveListDragEnd({
      state: state({ handledZoneDrop: true, pendingMove: false, hoverCollectionId: 10 }),
      items: ITEMS,
    })).toEqual({ kind: 'zoneHandled', refresh: true });
  });

  it('returns a hover plan when a collection zone was hovered without a handled drop', () => {
    expect(resolveListDragEnd({
      state: state({ hoverCollectionId: 10 }),
      params: { key: '2', fromIndex: 1, toIndex: 0 },
      items: ITEMS,
    })).toEqual({ kind: 'hover' });
  });

  it('uses valid drag metadata for the dragged id and pin decision', () => {
    expect(resolveListDragEnd({
      state: state({ itemId: 99 }),
      params: { key: '2', fromIndex: 1, toIndex: 0 },
      items: ITEMS,
    })).toEqual({
      kind: 'reorder',
      draggedId: 2,
      pin: true,
    });
  });

  it('falls back to the state item id and no pin without valid metadata', () => {
    expect(resolveListDragEnd({
      state: state({ itemId: 5 }),
      params: { key: '2' },
      items: ITEMS,
    })).toEqual({
      kind: 'reorder',
      draggedId: 5,
      pin: null,
    });

    expect(resolveListDragEnd({
      state: state({ itemId: null }),
      items: ITEMS,
    })).toEqual({
      kind: 'reorder',
      draggedId: null,
      pin: null,
    });
  });
});
