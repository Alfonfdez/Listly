import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { usePhotoDeleteFlow } from '../../src/hooks/usePhotoDeleteFlow';
import { PHOTO_CONFIRM } from '../../src/constants/types';
import { photoRefKey, type PhotoRef } from '../../src/utils/photoQueries';

const repoMocks = vi.hoisted(() => ({
  removePhotos: vi.fn(),
  removePhotoRefs: vi.fn(),
}));

vi.mock('../../src/database', () => ({
  itemPhotoRepo: {
    removePhotos: repoMocks.removePhotos,
    removePhotoRefs: repoMocks.removePhotoRefs,
  },
}));

interface OptionOverrides {
  selectedIds?: ReadonlySet<string>;
  refsByKey?: ReadonlyMap<string, PhotoRef>;
  missingUris?: string[];
}

const URI = 'file:///data/user/0/com.listly.app/files/item_photo_1_1.jpg';
const MISSING = 'file:///data/user/0/com.listly.app/files/item_photo_9_9.jpg';
const REF: PhotoRef = { itemId: 1, uri: URI };
const KEY = photoRefKey(REF);

function makeOptions(overrides: OptionOverrides = {}) {
  return {
    selectedIds: new Set([KEY]),
    refsByKey: new Map([[KEY, REF]]),
    missingUris: [MISSING],
    resetMissingFilter: vi.fn(),
    exitSelectMode: vi.fn(),
    clearListItemsCache: vi.fn(),
    refresh: vi.fn(async () => true),
    reload: vi.fn(async () => {}),
    ...overrides,
  };
}

describe('usePhotoDeleteFlow', () => {
  beforeEach(() => {
    repoMocks.removePhotos.mockReset();
    repoMocks.removePhotoRefs.mockReset();
    repoMocks.removePhotos.mockResolvedValue({ refsRemoved: 1, filesReleased: 1 });
    repoMocks.removePhotoRefs.mockResolvedValue({ refsRemoved: 1, filesReleased: 0 });
  });

  it('deletes selected references and refreshes the library', async () => {
    const options = makeOptions();
    const { result } = await renderHook(() => usePhotoDeleteFlow(options));

    await act(async () => result.current.openDeleteConfirm());
    expect(result.current.confirm).toBe(PHOTO_CONFIRM.delete);

    await act(async () => {
      await result.current.acceptDelete();
    });

    expect(repoMocks.removePhotoRefs).toHaveBeenCalledWith([REF]);
    expect(repoMocks.removePhotos).not.toHaveBeenCalled();
    expect(options.resetMissingFilter).toHaveBeenCalled();
    expect(options.exitSelectMode).toHaveBeenCalled();
    expect(options.clearListItemsCache).toHaveBeenCalled();
    expect(options.refresh).toHaveBeenCalledTimes(1);
    expect(options.reload).toHaveBeenCalledTimes(1);
    expect(options.refresh.mock.invocationCallOrder[0]).toBeLessThan(
      options.reload.mock.invocationCallOrder[0],
    );
    expect(result.current.confirm).toBeNull();
    expect(result.current.busy).toBe(false);
  });

  it('removes missing photo references and refreshes the library', async () => {
    const options = makeOptions({
      selectedIds: new Set(),
      refsByKey: new Map(),
      missingUris: [MISSING],
    });
    const { result } = await renderHook(() => usePhotoDeleteFlow(options));

    await act(async () => result.current.openMissingConfirm());
    expect(result.current.confirm).toBe(PHOTO_CONFIRM.missing);

    await act(async () => {
      await result.current.acceptDelete();
    });

    expect(repoMocks.removePhotos).toHaveBeenCalledWith([MISSING]);
    expect(repoMocks.removePhotoRefs).not.toHaveBeenCalled();
    expect(options.resetMissingFilter).toHaveBeenCalled();
    expect(options.exitSelectMode).toHaveBeenCalled();
    expect(options.clearListItemsCache).toHaveBeenCalled();
    expect(options.refresh).toHaveBeenCalledTimes(1);
    expect(options.reload).toHaveBeenCalledTimes(1);
    expect(result.current.confirm).toBeNull();
    expect(result.current.busy).toBe(false);
  });

  it('closes confirmations and ignores stale selected refs without side effects', async () => {
    const options = makeOptions({
      selectedIds: new Set([KEY]),
      refsByKey: new Map(),
    });
    const { result } = await renderHook(() => usePhotoDeleteFlow(options));

    await act(async () => result.current.openDeleteConfirm());
    await act(async () => {
      await result.current.acceptDelete();
    });

    expect(repoMocks.removePhotoRefs).not.toHaveBeenCalled();
    expect(repoMocks.removePhotos).not.toHaveBeenCalled();
    expect(options.resetMissingFilter).not.toHaveBeenCalled();
    expect(options.exitSelectMode).not.toHaveBeenCalled();
    expect(options.clearListItemsCache).not.toHaveBeenCalled();
    expect(options.refresh).not.toHaveBeenCalled();
    expect(options.reload).not.toHaveBeenCalled();
    expect(result.current.confirm).toBeNull();

    await act(async () => result.current.openMissingConfirm());
    await act(async () => result.current.closeConfirm());
    expect(result.current.confirm).toBeNull();
  });

  it('ignores a second accept while a delete is running', async () => {
    let resolveRefs!: (value: { refsRemoved: number; filesReleased: number }) => void;
    const pending = new Promise<{ refsRemoved: number; filesReleased: number }>(resolve => {
      resolveRefs = resolve;
    });
    repoMocks.removePhotoRefs.mockReturnValueOnce(pending);
    const options = makeOptions();
    const { result } = await renderHook(() => usePhotoDeleteFlow(options));

    await act(async () => result.current.openDeleteConfirm());
    let first!: Promise<void>;
    await act(async () => {
      first = result.current.acceptDelete();
    });
    expect(result.current.busy).toBe(true);

    await act(async () => {
      await result.current.acceptDelete();
    });
    expect(repoMocks.removePhotoRefs).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveRefs({ refsRemoved: 1, filesReleased: 0 });
      await first;
    });
    expect(result.current.busy).toBe(false);
    expect(options.refresh).toHaveBeenCalledTimes(1);
    expect(options.reload).toHaveBeenCalledTimes(1);
  });

  it('ignores a second same-tick accept before busy renders', async () => {
    let resolveRefs!: (value: { refsRemoved: number; filesReleased: number }) => void;
    const pending = new Promise<{ refsRemoved: number; filesReleased: number }>(resolve => {
      resolveRefs = resolve;
    });
    repoMocks.removePhotoRefs.mockReturnValueOnce(pending);
    const options = makeOptions();
    const { result } = await renderHook(() => usePhotoDeleteFlow(options));

    await act(async () => result.current.openDeleteConfirm());
    let first!: Promise<void>;
    await act(async () => {
      first = result.current.acceptDelete();
      await result.current.acceptDelete();
    });
    expect(repoMocks.removePhotoRefs).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveRefs({ refsRemoved: 1, filesReleased: 0 });
      await first;
    });
    expect(result.current.busy).toBe(false);
  });

  it('logs failures, closes the confirmation and keeps follow-up actions untouched', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    repoMocks.removePhotoRefs.mockRejectedValueOnce(new Error('disk full'));
    const options = makeOptions();
    const { result } = await renderHook(() => usePhotoDeleteFlow(options));

    await act(async () => result.current.openDeleteConfirm());
    await act(async () => {
      await result.current.acceptDelete();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(result.current.confirm).toBeNull();
    expect(result.current.busy).toBe(false);
    expect(options.resetMissingFilter).not.toHaveBeenCalled();
    expect(options.exitSelectMode).not.toHaveBeenCalled();
    expect(options.clearListItemsCache).not.toHaveBeenCalled();
    expect(options.refresh).not.toHaveBeenCalled();
    expect(options.reload).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
