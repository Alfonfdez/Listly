import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useCollectionDeleteFlow } from '../../src/hooks/useCollectionDeleteFlow';

const repoMocks = vi.hoisted(() => ({
  deleteCollections: vi.fn(),
  deleteLists: vi.fn(),
}));

vi.mock('../../src/database', () => ({
  collectionRepo: { deleteMany: repoMocks.deleteCollections },
  listRepo: { deleteMany: repoMocks.deleteLists },
}));

type Options = Parameters<typeof useCollectionDeleteFlow>[0];

function makeOptions(overrides: Partial<Options> = {}): Options {
  return {
    selectedCollectionIds: new Set([10]),
    selectedIds: new Set([1]),
    clearSelectedCollections: vi.fn(),
    exitSelectMode: vi.fn(),
    refresh: vi.fn(async () => true),
    ...overrides,
  };
}

describe('useCollectionDeleteFlow', () => {
  beforeEach(() => {
    repoMocks.deleteCollections.mockReset();
    repoMocks.deleteLists.mockReset();
    repoMocks.deleteCollections.mockResolvedValue(undefined);
    repoMocks.deleteLists.mockResolvedValue(undefined);
  });

  it('opens, closes and resets the collection and combined delete modals', async () => {
    const { result } = await renderHook(() => useCollectionDeleteFlow(makeOptions()));

    expect(result.current.collectionDeleteVisible).toBe(false);
    expect(result.current.combinedDeleteVisible).toBe(false);

    await act(async () => {
      result.current.openCollectionDelete();
    });
    expect(result.current.collectionDeleteVisible).toBe(true);
    expect(result.current.combinedDeleteVisible).toBe(false);

    await act(async () => {
      result.current.closeCollectionDelete();
    });
    expect(result.current.collectionDeleteVisible).toBe(false);

    await act(async () => {
      result.current.openCombinedDelete();
    });
    expect(result.current.combinedDeleteVisible).toBe(true);

    await act(async () => {
      result.current.openCollectionDelete();
      result.current.resetDeleteModals();
    });
    expect(result.current.collectionDeleteVisible).toBe(false);
    expect(result.current.combinedDeleteVisible).toBe(false);

    await act(async () => {
      result.current.openCombinedDelete();
      result.current.closeCombinedDelete();
    });
    expect(result.current.combinedDeleteVisible).toBe(false);
  });

  it('deletes collections then selected lists, clears selection, refreshes and exits', async () => {
    const refresh = vi.fn(async () => true);
    const options = makeOptions({ refresh });
    const { result } = await renderHook(() => useCollectionDeleteFlow(options));

    await act(async () => {
      result.current.openCollectionDelete();
    });
    await act(async () => {
      await result.current.confirmCollectionDelete('move');
    });

    expect(repoMocks.deleteCollections).toHaveBeenCalledWith([10], 'move');
    expect(repoMocks.deleteLists).toHaveBeenCalledWith([1]);
    expect(repoMocks.deleteCollections.mock.invocationCallOrder[0])
      .toBeLessThan(repoMocks.deleteLists.mock.invocationCallOrder[0]);
    expect(repoMocks.deleteLists.mock.invocationCallOrder[0])
      .toBeLessThan(refresh.mock.invocationCallOrder[0]);
    expect(options.clearSelectedCollections).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(options.exitSelectMode).toHaveBeenCalledTimes(1);
    expect(result.current.collectionDeleteVisible).toBe(false);
  });

  it('confirms combined deletion with cascade and skips lists when none are selected', async () => {
    const options = makeOptions({
      selectedCollectionIds: new Set([20]),
      selectedIds: new Set(),
    });
    const { result } = await renderHook(() => useCollectionDeleteFlow(options));

    await act(async () => {
      result.current.openCombinedDelete();
    });
    expect(result.current.combinedDeleteVisible).toBe(true);

    await act(async () => {
      await result.current.confirmCombinedDelete();
    });

    expect(repoMocks.deleteCollections).toHaveBeenCalledWith([20], 'cascade');
    expect(repoMocks.deleteLists).not.toHaveBeenCalled();
    expect(options.clearSelectedCollections).toHaveBeenCalledTimes(1);
    expect(options.refresh).toHaveBeenCalledTimes(1);
    expect(options.exitSelectMode).toHaveBeenCalledTimes(1);
    expect(result.current.combinedDeleteVisible).toBe(false);
  });

  it('logs failures and still clears selection, exits and closes the modal', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    repoMocks.deleteCollections.mockRejectedValueOnce(new Error('db down'));
    const options = makeOptions();
    const { result } = await renderHook(() => useCollectionDeleteFlow(options));

    await act(async () => {
      result.current.openCollectionDelete();
    });
    await act(async () => {
      await result.current.confirmCollectionDelete('cascade');
    });

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('delete selected collections'));
    expect(repoMocks.deleteLists).not.toHaveBeenCalled();
    expect(options.refresh).not.toHaveBeenCalled();
    expect(options.clearSelectedCollections).toHaveBeenCalledTimes(1);
    expect(options.exitSelectMode).toHaveBeenCalledTimes(1);
    expect(result.current.collectionDeleteVisible).toBe(false);
    errorSpy.mockRestore();
  });

  it('refreshes after a partial failure once collections were deleted', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    repoMocks.deleteLists.mockRejectedValueOnce(new Error('list delete failed'));
    const options = makeOptions();
    const { result } = await renderHook(() => useCollectionDeleteFlow(options));

    await act(async () => {
      result.current.openCollectionDelete();
    });
    await act(async () => {
      await result.current.confirmCollectionDelete('cascade');
    });

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('delete selected collections'));
    expect(options.refresh).toHaveBeenCalledTimes(1);
    expect(options.clearSelectedCollections).toHaveBeenCalledTimes(1);
    expect(options.exitSelectMode).toHaveBeenCalledTimes(1);
    expect(result.current.collectionDeleteVisible).toBe(false);
    errorSpy.mockRestore();
  });

  it('ignores a second same-tick delete option', async () => {
    let finish!: () => void;
    repoMocks.deleteCollections.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const options = makeOptions();
    const { result } = await renderHook(() => useCollectionDeleteFlow(options));

    await act(async () => {
      result.current.openCollectionDelete();
    });
    let first!: Promise<void>;
    await act(async () => {
      first = result.current.confirmCollectionDelete('cascade');
      await result.current.confirmCollectionDelete('cascade');
    });
    expect(repoMocks.deleteCollections).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish();
      await first;
    });
    expect(options.refresh).toHaveBeenCalledTimes(1);
  });

  it('uses updated selection ids after rerender', async () => {
    const first = makeOptions();
    const { result, rerender } = await renderHook(
      (props: Options) => useCollectionDeleteFlow(props),
      { initialProps: first },
    );

    const next = makeOptions({
      selectedCollectionIds: new Set([20]),
      selectedIds: new Set([2]),
    });
    await rerender(next);
    await act(async () => {
      await result.current.confirmCombinedDelete();
    });

    expect(repoMocks.deleteCollections).toHaveBeenCalledWith([20], 'cascade');
    expect(repoMocks.deleteLists).toHaveBeenCalledWith([2]);
    expect(first.refresh).not.toHaveBeenCalled();
    expect(next.refresh).toHaveBeenCalledTimes(1);
    expect(next.exitSelectMode).toHaveBeenCalledTimes(1);
  });
});
