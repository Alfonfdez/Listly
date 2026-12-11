import { describe, expect, it } from 'vitest';
import { allInSet, everyInSet, toggleInSet, toggleSelectionSet } from '../../src/utils/set';

describe('set helpers', () => {
  it('toggles one id without mutating the input', () => {
    const original = new Set([1, 2]);

    const added = toggleInSet(original, 3);
    expect([...added].sort()).toEqual([1, 2, 3]);
    expect([...original]).toEqual([1, 2]);

    const removed = toggleInSet(original, 2);
    expect([...removed]).toEqual([1]);
  });

  it('reports all-in-set only for a non-empty fully selected list', () => {
    const selected = new Set([1, 2]);

    expect(allInSet(selected, [])).toBe(false);
    expect(allInSet(selected, [1])).toBe(true);
    expect(allInSet(selected, [1, 2])).toBe(true);
    expect(allInSet(selected, [1, 3])).toBe(false);
  });

  it('treats an empty list as fully selected for combined groups', () => {
    const selected = new Set([1]);

    expect(everyInSet(selected, [])).toBe(true);
    expect(everyInSet(selected, [1])).toBe(true);
    expect(everyInSet(selected, [1, 2])).toBe(false);
  });

  it('selects every id, or clears them when all are selected', () => {
    expect([...toggleSelectionSet(new Set<number>(), [1, 2])].sort()).toEqual([1, 2]);
    expect(toggleSelectionSet(new Set([1, 2]), [1, 2]).size).toBe(0);
    expect([...toggleSelectionSet(new Set([1]), [1, 2])].sort()).toEqual([1, 2]);
    expect(toggleSelectionSet(new Set([1]), []).size).toBe(0);
  });
});
