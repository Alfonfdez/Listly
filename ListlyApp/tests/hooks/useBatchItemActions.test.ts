import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useBatchItemActions } from '../../src/hooks/useBatchItemActions';

describe('useBatchItemActions', () => {
  it('delegates complete-all to setAllChecked(true)', async () => {
    const setAllChecked = vi.fn(async () => {});
    const deleteCompleted = vi.fn(async () => {});
    const { result } = await renderHook(() => useBatchItemActions({ setAllChecked, deleteCompleted }));

    await act(async () => {
      await result.current.completeAll();
    });

    expect(setAllChecked).toHaveBeenCalledWith(true);
    expect(deleteCompleted).not.toHaveBeenCalled();
  });

  it('delegates uncomplete-all to setAllChecked(false)', async () => {
    const setAllChecked = vi.fn(async () => {});
    const deleteCompleted = vi.fn(async () => {});
    const { result } = await renderHook(() => useBatchItemActions({ setAllChecked, deleteCompleted }));

    await act(async () => {
      await result.current.uncompleteAll();
    });

    expect(setAllChecked).toHaveBeenCalledWith(false);
  });

  it('opens and closes the clear-completed confirmation', async () => {
    const { result } = await renderHook(() => useBatchItemActions({
      setAllChecked: vi.fn(async () => {}),
      deleteCompleted: vi.fn(async () => {}),
    }));

    expect(result.current.clearCompletedVisible).toBe(false);
    await act(async () => {
      result.current.openClearCompleted();
    });
    expect(result.current.clearCompletedVisible).toBe(true);
    await act(async () => {
      result.current.closeClearCompleted();
    });
    expect(result.current.clearCompletedVisible).toBe(false);
  });

  it('closes the confirmation and awaits deleteCompleted', async () => {
    const deleteCompleted = vi.fn(async () => {});
    const { result } = await renderHook(() => useBatchItemActions({
      setAllChecked: vi.fn(async () => {}),
      deleteCompleted,
    }));

    await act(async () => {
      result.current.openClearCompleted();
    });
    await act(async () => {
      await result.current.clearCompleted();
    });

    expect(deleteCompleted).toHaveBeenCalledTimes(1);
    expect(result.current.clearCompletedVisible).toBe(false);
  });

  it('ignores a second same-tick clear-completed confirm', async () => {
    let finish!: () => void;
    const deleteCompleted = vi.fn(async () => {});
    deleteCompleted.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const { result } = await renderHook(() => useBatchItemActions({
      setAllChecked: vi.fn(async () => {}),
      deleteCompleted,
    }));

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.clearCompleted();
      await result.current.clearCompleted();
    });
    expect(deleteCompleted).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish();
      await first;
    });

    await act(async () => {
      await result.current.clearCompleted();
    });
    expect(deleteCompleted).toHaveBeenCalledTimes(2);
  });
});
