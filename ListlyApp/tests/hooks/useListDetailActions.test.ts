import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useListDetailActions } from '../../src/hooks/useListDetailActions';
import { ROUTES, type NavigationProp } from '../../src/constants/types';
import { en } from '../../src/i18n/en';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

const mocks = vi.hoisted(() => ({
  deleteList: vi.fn(async () => {}),
  moveToCollection: vi.fn(async () => {}),
  removeFromCollection: vi.fn(async () => {}),
  popToTop: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock('../../src/database', () => ({
  listRepo: {
    delete: mocks.deleteList,
    moveToCollection: mocks.moveToCollection,
    removeFromCollection: mocks.removeFromCollection,
  },
}));

vi.mock('../../src/hooks/useLabels', () => ({
  useLabels: () => en,
}));

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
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

const COLLECTION = {
  id: 9,
  name: 'Home',
  color: '#A855F7',
  icon: 'albums-outline',
  created_at: 'x',
  updated_at: 'x',
  position: 0,
  pinned: 0,
  total: 1,
  completed: 0,
} as CollectionWithCounts;

type Options = Parameters<typeof useListDetailActions>[0];

function makeOptions(overrides: Partial<Options> = {}): Options {
  return {
    list: LIST,
    listId: LIST.id,
    collections: [COLLECTION],
    refresh: vi.fn(async () => true),
    navigation: {
      popToTop: mocks.popToTop,
      navigate: mocks.navigate,
    } as unknown as NavigationProp<'ListDetail'>,
    vaultReady: true,
    ...overrides,
  };
}

describe('useListDetailActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.deleteList.mockResolvedValue(undefined);
    mocks.moveToCollection.mockResolvedValue(undefined);
    mocks.removeFromCollection.mockResolvedValue(undefined);
  });

  it('opens the lock modal when available and falls back to vault info', async () => {
    const ready = await renderHook(() => useListDetailActions(makeOptions()));
    await act(async () => {
      ready.result.current.openLock();
    });
    expect(ready.result.current.lockModalVisible).toBe(true);
    expect(ready.result.current.vaultInfoVisible).toBe(false);

    const unavailable = await renderHook(() => useListDetailActions(makeOptions({ vaultReady: false })));
    await act(async () => {
      unavailable.result.current.openLock();
    });
    expect(unavailable.result.current.lockModalVisible).toBe(false);
    expect(unavailable.result.current.vaultInfoVisible).toBe(true);
  });

  it('deletes the list, refreshes and pops to top while tracking busy', async () => {
    let finish!: () => void;
    mocks.deleteList.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const options = makeOptions();
    const { result } = await renderHook(() => useListDetailActions(options));

    let pending!: Promise<void>;
    await act(async () => {
      result.current.setDeleteListVisible(true);
      pending = result.current.deleteList();
    });
    expect(result.current.deleteListBusy).toBe(true);

    await act(async () => {
      finish();
      await pending;
    });

    expect(mocks.deleteList).toHaveBeenCalledWith(1);
    expect(options.refresh).toHaveBeenCalledTimes(1);
    expect(mocks.popToTop).toHaveBeenCalledTimes(1);
    expect(result.current.deleteListBusy).toBe(false);
  });

  it('logs a delete failure, closes the modal and clears busy', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.deleteList.mockRejectedValueOnce(new Error('db down'));
    const options = makeOptions();
    const { result } = await renderHook(() => useListDetailActions(options));

    await act(async () => {
      result.current.setDeleteListVisible(true);
      await result.current.deleteList();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(result.current.deleteListVisible).toBe(false);
    expect(result.current.deleteListBusy).toBe(false);
    expect(options.refresh).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('ignores a second same-tick delete while the first is pending', async () => {
    let finish!: () => void;
    mocks.deleteList.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const { result } = await renderHook(() => useListDetailActions(makeOptions()));

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.deleteList();
      await result.current.deleteList();
    });
    expect(mocks.deleteList).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish();
      await first;
    });
  });

  it('moves the list with a same-tick guard and navigates on duplicate', async () => {
    let finish!: () => void;
    mocks.moveToCollection.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const options = makeOptions();
    const { result, rerender } = await renderHook(
      (props: Options) => useListDetailActions(props),
      { initialProps: options },
    );

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.moveListTo(9);
      await result.current.moveListTo(9);
    });
    expect(mocks.moveToCollection).toHaveBeenCalledTimes(1);
    await act(async () => {
      finish();
      await first;
    });
    expect(options.refresh).toHaveBeenCalledTimes(1);
    expect(result.current.moveNotice).toBe(en.list_moved_to('Home'));

    await rerender({ ...options, list: { ...LIST, collection_id: 9 } });
    await act(async () => {
      await result.current.moveListTo(null);
    });
    expect(mocks.removeFromCollection).toHaveBeenCalledWith(1);

    await act(async () => {
      result.current.duplicateList();
    });
    expect(mocks.navigate).toHaveBeenCalledWith(ROUTES.CreateList, { duplicateFromListId: 1 });
  });
});
