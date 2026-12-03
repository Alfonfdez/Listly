import { describe, expect, it } from 'vitest';
import { moveWithinOrder } from '../../src/utils/order';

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
