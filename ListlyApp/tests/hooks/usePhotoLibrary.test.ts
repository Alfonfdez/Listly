import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { usePhotoLibrary } from '../../src/hooks/usePhotoLibrary';
import type { Item, List } from '../../src/database/types';

const repoMocks = vi.hoisted(() => ({
  listAll: vi.fn(),
  list: vi.fn(),
}));

vi.mock('../../src/database', () => ({
  itemRepo: { listAll: repoMocks.listAll },
  listRepo: { list: repoMocks.list },
}));

const fileMocks = vi.hoisted(() => ({ listStoredPhotoFiles: vi.fn() }));

vi.mock('../../src/utils/itemPhotos', async () => {
  const actual = await vi.importActual<typeof import('../../src/utils/itemPhotos')>('../../src/utils/itemPhotos');
  return { ...actual, listStoredPhotoFiles: fileMocks.listStoredPhotoFiles };
});

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => ({ dataVersion: 0 }),
}));

const LIST: List = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  created_at: 'x',
  position: 0,
  pinned: 0,
  kind: 'standard',
  collection_id: null,
  currency: null,
  amount_format: null,
};

const ITEM: Item = {
  id: 1,
  list_id: 1,
  name: 'Milk',
  checked: 0,
  note: null,
  position: 0,
  created_at: 'x',
  updated_at: 'x',
  pictures: JSON.stringify(['file:///data/user/0/com.listly.app/files/item_photo_1_1.jpg']),
  amount_minor: null,
  quantity: 0,
};

describe('usePhotoLibrary', () => {
  beforeEach(() => {
    repoMocks.listAll.mockReset();
    repoMocks.list.mockReset();
    fileMocks.listStoredPhotoFiles.mockReset();
    repoMocks.listAll.mockResolvedValue([ITEM]);
    repoMocks.list.mockResolvedValue([LIST]);
    fileMocks.listStoredPhotoFiles.mockReturnValue([{ name: 'item_photo_1_1.jpg', size: 1024 }]);
  });

  it('loads the library and totals', async () => {
    const { result } = await renderHook(() => usePhotoLibrary());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe(false);
    expect(result.current.library?.summary.photoCount).toBe(1);
    expect(result.current.library?.groups[0].name).toBe('Groceries');
  });

  it('reloads on demand', async () => {
    const { result } = await renderHook(() => usePhotoLibrary());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.reload();

    expect(repoMocks.listAll).toHaveBeenCalledTimes(2);
  });

  it('ignores a stale load that resolves after a newer one', async () => {
    let resolveFirst!: (items: Item[]) => void;
    const first = new Promise<Item[]>(resolve => {
      resolveFirst = resolve;
    });
    repoMocks.listAll.mockReturnValueOnce(first);
    const { result } = await renderHook(() => usePhotoLibrary());

    repoMocks.listAll.mockResolvedValueOnce([{ ...ITEM, name: 'Bread' }]);
    await act(async () => {
      await result.current.reload();
    });
    await waitFor(() => expect(result.current.library?.groups[0]?.items[0]?.name).toBe('Bread'));

    await act(async () => {
      resolveFirst([ITEM]);
    });

    expect(result.current.library?.groups[0]?.items[0]?.name).toBe('Bread');
  });

  it('ignores a load that resolves after unmount', async () => {
    let resolveItems!: (items: Item[]) => void;
    repoMocks.listAll.mockReturnValueOnce(new Promise<Item[]>(resolve => {
      resolveItems = resolve;
    }));
    const { unmount } = await renderHook(() => usePhotoLibrary());
    unmount();

    await act(async () => {
      resolveItems([ITEM]);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(fileMocks.listStoredPhotoFiles).not.toHaveBeenCalled();
  });

  it('reports a load failure', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    repoMocks.listAll.mockRejectedValue(new Error('db down'));
    const { result } = await renderHook(() => usePhotoLibrary());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe(true);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
