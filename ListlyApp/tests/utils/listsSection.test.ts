import { describe, expect, it, vi } from 'vitest';
import { moveActionsForIndex } from '../../src/utils/listsSection';

describe('listsSection', () => {
  it('returns undefined when reordering is disabled or the index is missing', () => {
    const onMove = vi.fn();
    expect(moveActionsForIndex(0, 3, false, onMove)).toBeUndefined();
    expect(moveActionsForIndex(undefined, 3, true, onMove)).toBeUndefined();
  });

  it('exposes both move actions for a middle item', () => {
    const actions = moveActionsForIndex(1, 3, true, vi.fn());
    expect(actions?.up).toBeTypeOf('function');
    expect(actions?.down).toBeTypeOf('function');
  });

  it('omits the boundary action for the first and last item', () => {
    const first = moveActionsForIndex(0, 3, true, vi.fn());
    expect(first?.up).toBeUndefined();
    expect(first?.down).toBeTypeOf('function');

    const last = moveActionsForIndex(2, 3, true, vi.fn());
    expect(last?.up).toBeTypeOf('function');
    expect(last?.down).toBeUndefined();
  });

  it('forwards the move delta from the callbacks', () => {
    const onMove = vi.fn();
    const actions = moveActionsForIndex(1, 3, true, onMove);
    actions?.up?.();
    actions?.down?.();
    expect(onMove).toHaveBeenNthCalledWith(1, -1);
    expect(onMove).toHaveBeenNthCalledWith(2, 1);
  });

  it('returns empty move actions for a single-item section', () => {
    const actions = moveActionsForIndex(0, 1, true, vi.fn());
    expect(actions).toEqual({ up: undefined, down: undefined });
  });
});
