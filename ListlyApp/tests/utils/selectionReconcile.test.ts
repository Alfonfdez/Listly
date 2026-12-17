import { describe, expect, it } from 'vitest';
import { reconcileSelectedIds } from '../../src/utils/selectionReconcile';

describe('reconcileSelectedIds', () => {
  it('returns the same reference for an empty previous set', () => {
    const previous = new Set<number>();
    expect(reconcileSelectedIds(previous, [1, 2])).toBe(previous);
  });

  it('returns the same reference when all selected keys are visible', () => {
    const previous = new Set([2, 1]);
    expect(reconcileSelectedIds(previous, [1, 2, 3])).toBe(previous);
  });

  it('drops hidden keys while keeping visible selected keys', () => {
    expect([...reconcileSelectedIds(new Set([1, 2, 3]), [1, 3])]).toEqual([1, 3]);
  });

  it('preserves the previous iteration order of retained keys', () => {
    expect([...reconcileSelectedIds(new Set([3, 1, 2]), [2, 3])]).toEqual([3, 2]);
  });

  it('returns an empty set when all selected keys are hidden', () => {
    const previous = new Set([1, 2]);
    const result = reconcileSelectedIds(previous, [3, 4]);
    expect([...result]).toEqual([]);
    expect(result).not.toBe(previous);
  });
});
