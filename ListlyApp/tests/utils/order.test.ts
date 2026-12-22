import { describe, expect, it } from 'vitest';
import { applyAccessibleMove, moveWithinOrder } from '../../src/utils/order';

const items = [{ id: 1 }, { id: 2 }, { id: 3 }];

describe('moveWithinOrder', () => {
  it('moves an item one slot down', () => {
    expect(moveWithinOrder(items, 1, 1)).toEqual({ ids: [2, 1, 3], fromIndex: 0, toIndex: 1 });
  });

  it('moves an item one slot up', () => {
    expect(moveWithinOrder(items, 3, -1)).toEqual({ ids: [1, 3, 2], fromIndex: 2, toIndex: 1 });
  });

  it('returns null at the edges so nothing is written', () => {
    expect(moveWithinOrder(items, 1, -1)).toBeNull();
    expect(moveWithinOrder(items, 3, 1)).toBeNull();
    expect(moveWithinOrder([{ id: 1 }], 1, 1)).toBeNull();
  });

  it('returns null for an unknown id', () => {
    expect(moveWithinOrder(items, 99, 1)).toBeNull();
  });

  it('keeps the length and the other ids in order', () => {
    const move = moveWithinOrder([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }], 2, 1);
    expect(move?.ids).toEqual([1, 3, 2, 4]);
    expect(move?.ids).toHaveLength(4);
  });
});

describe('applyAccessibleMove', () => {
  const items = [
    { id: 1, pinned: 0 as const, label: 'one' },
    { id: 2, pinned: 1 as const, label: 'two' },
    { id: 3, pinned: 0 as const, label: 'three' },
  ];

  it('reorders items by id and keeps their object data', () => {
    expect(applyAccessibleMove(items, [2, 1, 3], 1, null)).toEqual([
      items[1],
      items[0],
      items[2],
    ]);
  });

  it('updates only the moved item pin when a pin change is given', () => {
    expect(applyAccessibleMove(items, [1, 2, 3], 2, true)).toEqual([
      items[0],
      { ...items[1], pinned: 1 },
      items[2],
    ]);
    expect(applyAccessibleMove(items, [2, 1, 3], 2, false)).toEqual([
      { ...items[1], pinned: 0 },
      items[0],
      items[2],
    ]);
  });

  it('drops ids that are not present in the current items', () => {
    expect(applyAccessibleMove(items, [3, 99, 1], 1, null)).toEqual([
      items[2],
      items[0],
    ]);
  });
});
