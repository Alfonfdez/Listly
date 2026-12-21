import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useMergeFlow } from '../../src/hooks/useMergeFlow';
import type { ListWithCounts } from '../../src/database/types';

const { mergeInto } = vi.hoisted(() => ({
  mergeInto: vi.fn(async (_sourceId: number, _targetId: number) => {}),
}));

vi.mock('../../src/database', () => ({
  itemRepo: { mergeInto },
}));

function list(id: number, name: string): ListWithCounts {
  return {
    id,
    name,
    color: '#22D3EE',
    icon: 'cart-outline',
    collection_id: null,
    created_at: 'x',
    updated_at: 'x',
    position: 0,
    pinned: 0,
    kind: 'standard',
    currency: null,
    amount_format: null,
    total: 1,
    completed: 0,
  };
}

describe('useMergeFlow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mergeInto.mockResolvedValue(undefined);
  });

  it('opens and closes the picker and stores the merge target', async () => {
    const { result } = await renderHook(() => useMergeFlow({
      list: list(1, 'Source'),
      refresh: vi.fn(async () => true),
      onMerged: vi.fn(),
    }));

    expect(result.current.mergePickerVisible).toBe(false);
    await act(async () => {
      result.current.openMergePicker();
    });
    expect(result.current.mergePickerVisible).toBe(true);
    await act(async () => {
      result.current.setMergeTarget(list(2, 'Target'));
    });
    expect(result.current.mergeTarget?.id).toBe(2);
    await act(async () => {
      result.current.closeMergePicker();
    });
    expect(result.current.mergePickerVisible).toBe(false);
  });

  it('merges into the target, refreshes and reports the target', async () => {
    const refresh = vi.fn(async () => true);
    const onMerged = vi.fn();
    const target = list(2, 'Target');
    const { result } = await renderHook(() => useMergeFlow({
      list: list(1, 'Source'),
      refresh,
      onMerged,
    }));

    await act(async () => {
      result.current.setMergeTarget(target);
      await result.current.doMerge(target);
    });

    expect(mergeInto).toHaveBeenCalledWith(1, 2);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(onMerged).toHaveBeenCalledWith(target);
    expect(result.current.mergeTarget).toBeNull();
    expect(result.current.mergeBusy).toBe(false);
  });

  it('does nothing when the source list is missing', async () => {
    const onMerged = vi.fn();
    const { result } = await renderHook(() => useMergeFlow({
      list: undefined,
      refresh: vi.fn(async () => true),
      onMerged,
    }));

    await act(async () => {
      await result.current.doMerge(list(2, 'Target'));
    });

    expect(mergeInto).not.toHaveBeenCalled();
    expect(onMerged).not.toHaveBeenCalled();
  });

  it('logs a failed merge, clears busy and keeps the target', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mergeInto.mockRejectedValueOnce(new Error('db down'));
    const onMerged = vi.fn();
    const target = list(2, 'Target');
    const { result } = await renderHook(() => useMergeFlow({
      list: list(1, 'Source'),
      refresh: vi.fn(async () => true),
      onMerged,
    }));

    await act(async () => {
      result.current.setMergeTarget(target);
      await result.current.doMerge(target);
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(onMerged).not.toHaveBeenCalled();
    expect(result.current.mergeTarget).toEqual(target);
    expect(result.current.mergeBusy).toBe(false);
    errorSpy.mockRestore();
  });

  it('ignores a second same-tick confirm while the merge is pending', async () => {
    let finish!: () => void;
    mergeInto.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const refresh = vi.fn(async () => true);
    const onMerged = vi.fn();
    const target = list(2, 'Target');
    const { result } = await renderHook(() => useMergeFlow({
      list: list(1, 'Source'),
      refresh,
      onMerged,
    }));

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.doMerge(target);
      await result.current.doMerge(target);
    });
    expect(mergeInto).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish();
      await first;
    });
    expect(onMerged).toHaveBeenCalledTimes(1);
  });
});
