import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { useListDetailScreen } from '../../src/hooks/useListDetailScreen';
import type { CollectionWithCounts, Item, ListWithCounts } from '../../src/database/types';
import { en } from '../../src/i18n/en';

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  collection_id: null,
  created_at: 'x',
  position: 0,
  pinned: 0,
  kind: 'standard',
  total: 2,
  completed: 1,
};

const TARGET: ListWithCounts = { ...LIST, id: 2, name: 'Work' };

const ITEM: Item = {
  id: 5,
  list_id: 1,
  name: 'Milk',
  checked: 0,
  note: null,
  position: 0,
  created_at: 'x',
  updated_at: 'x',
  pictures: null,
  amount_minor: null,
  quantity: 0,
};

const mocks = vi.hoisted(() => ({
  route: { params: { listId: 1, notice: undefined as string | undefined } },
  nav: { navigate: vi.fn(), dispatch: vi.fn() },
  app: {
    lists: [] as ListWithCounts[],
    itemsByListId: new Map<number, Item[]>(),
    collections: [] as CollectionWithCounts[],
    refresh: vi.fn(async () => true),
    lockedListIds: new Set<number>(),
    ensureListItems: vi.fn(),
    dataVersion: 0,
  },
  useAmountFormat: vi.fn(),
  useLabels: vi.fn(),
  useKeyboardHeight: vi.fn(),
  useListDetailVault: vi.fn(),
  useListDetailActions: vi.fn(),
  useListDetailItems: vi.fn(),
  useItemStore: vi.fn(),
  useMergeFlow: vi.fn(),
  useListDetailItemControls: vi.fn(),
  useListDetailLockSubmit: vi.fn(),
  buildListDetailBodyProps: vi.fn(),
  buildListDetailModalProps: vi.fn(),
  headerProps: null as Record<string, unknown> | null,
  reset: vi.fn(),
}));

vi.mock('@react-navigation/native', () => ({
  useRoute: () => mocks.route,
  useNavigation: () => mocks.nav,
  CommonActions: { reset: (...args: unknown[]) => mocks.reset(...args) },
}));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => mocks.app,
}));

vi.mock('../../src/hooks/useAmountFormat', () => ({
  useAmountFormat: () => mocks.useAmountFormat(),
}));

vi.mock('../../src/hooks/useLabels', () => ({
  useLabels: () => mocks.useLabels(),
}));

vi.mock('../../src/hooks/useKeyboardHeight', () => ({
  useKeyboardHeight: () => mocks.useKeyboardHeight(),
}));

vi.mock('../../src/hooks/useListDetailVault', () => ({
  useListDetailVault: (...args: unknown[]) => mocks.useListDetailVault(...args),
}));

vi.mock('../../src/hooks/useListDetailActions', () => ({
  useListDetailActions: (...args: unknown[]) => mocks.useListDetailActions(...args),
}));

vi.mock('../../src/hooks/useListDetailItems', () => ({
  useListDetailItems: (...args: unknown[]) => mocks.useListDetailItems(...args),
}));

vi.mock('../../src/hooks/useItemStore', () => ({
  useItemStore: (...args: unknown[]) => mocks.useItemStore(...args),
}));

vi.mock('../../src/hooks/useMergeFlow', () => ({
  useMergeFlow: (...args: unknown[]) => mocks.useMergeFlow(...args),
}));

vi.mock('../../src/hooks/useListDetailItemControls', () => ({
  useListDetailItemControls: (...args: unknown[]) => mocks.useListDetailItemControls(...args),
}));

vi.mock('../../src/hooks/useListDetailLockSubmit', () => ({
  useListDetailLockSubmit: (...args: unknown[]) => mocks.useListDetailLockSubmit(...args),
}));

vi.mock('../../src/hooks/listDetailBodyProps', () => ({
  buildListDetailBodyProps: (...args: unknown[]) => mocks.buildListDetailBodyProps(...args),
}));

vi.mock('../../src/hooks/listDetailModalProps', () => ({
  buildListDetailModalProps: (...args: unknown[]) => mocks.buildListDetailModalProps(...args),
}));

vi.mock('../../src/components/ListDetailHeader', () => ({
  default: (props: Record<string, unknown>) => {
    mocks.headerProps = props;
    return <Text testID="list-detail-header">{String((props.list as ListWithCounts).name)}</Text>;
  },
}));

let vaultResult: Record<string, unknown>;
let actionsResult: Record<string, unknown>;
let itemsResult: Record<string, unknown>;
let storeResult: Record<string, unknown>;
let mergeResult: Record<string, unknown>;
let controlsResult: Record<string, unknown>;
let submitLock: ReturnType<typeof vi.fn>;

describe('useListDetailScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.headerProps = null;
    mocks.route.params = { listId: 1, notice: undefined };
    mocks.app.lists = [LIST];
    mocks.app.itemsByListId = new Map();
    mocks.app.collections = [];
    mocks.app.refresh = vi.fn(async () => true);
    mocks.app.lockedListIds = new Set();
    mocks.app.ensureListItems = vi.fn();
    mocks.app.dataVersion = 0;

    mocks.useAmountFormat.mockReturnValue({ currency: 'none', amountFormat: 'plain' });
    mocks.useLabels.mockReturnValue(en);
    mocks.useKeyboardHeight.mockReturnValue(0);

    vaultResult = {
      vault: { unlocked: true, wrongPassphrase: false },
      vaultReady: true,
      unlock: vi.fn(),
      removeLock: vi.fn(),
      lockList: vi.fn(),
      changePassphrase: vi.fn(),
    };
    actionsResult = {
      passphraseChanged: false,
      markPassphraseChanged: vi.fn(),
      moveNotice: undefined,
      openLock: vi.fn(),
      setLockModalVisible: vi.fn(),
      setActionsMenuVisible: vi.fn(),
    };
    itemsResult = { repoItems: [ITEM], itemsReady: true };
    storeResult = { items: [ITEM], add: vi.fn() };
    mergeResult = { mergeTarget: null };
    controlsResult = {
      searchActive: false,
      query: '',
      setQuery: vi.fn(),
      closeSearch: vi.fn(),
      select: { selectedIds: new Set<number>() },
      selectMode: false,
      selectedIds: new Set<number>(),
      toggleSelectAll: vi.fn(),
      exitSelectMode: vi.fn(),
      openDeleteConfirm: vi.fn(),
      existingNames: new Set<string>(),
      handleDragEnd: vi.fn(),
      sort: { sortValue: 'manual' },
      sortLabel: 'Manual',
      sortActive: false,
      sortDirection: 'asc',
      openSortModal: vi.fn(),
      displayItems: [ITEM],
      selectableItemIds: [5],
      itemsScrollRef: { current: null },
      handleItemsScroll: vi.fn(),
      handleItemsLayout: vi.fn(),
      handleItemsContentSize: vi.fn(),
      clipboard: { copyPickerVisible: false },
      copiedAction: null,
      copiedToName: null,
      copyList: vi.fn(),
      mergeNoticeVisible: false,
      editing: { editing: null },
      batch: { clearCompletedVisible: false },
      openClearCompleted: vi.fn(),
      completeAll: vi.fn(),
      uncompleteAll: vi.fn(),
      numeric: false,
      done: 0,
      total: 1,
      pct: 0,
      countPercentText: '0%',
      valueProgress: null,
      handleAdded: vi.fn(),
      renderItem: vi.fn(),
      noResults: false,
    };
    submitLock = vi.fn();

    mocks.useListDetailVault.mockReturnValue(vaultResult);
    mocks.useListDetailActions.mockReturnValue(actionsResult);
    mocks.useListDetailItems.mockReturnValue(itemsResult);
    mocks.useItemStore.mockReturnValue(storeResult);
    mocks.useMergeFlow.mockReturnValue(mergeResult);
    mocks.useListDetailItemControls.mockReturnValue(controlsResult);
    mocks.useListDetailLockSubmit.mockReturnValue(submitLock);
    mocks.buildListDetailModalProps.mockReturnValue({ modal: true });
    mocks.buildListDetailBodyProps.mockReturnValue({ body: true });
  });

  it('returns notFound when the route list does not exist', async () => {
    mocks.app.lists = [];
    const { result } = await renderHook(() => useListDetailScreen());

    expect(result.current).toEqual({ status: 'notFound' });
    expect(mocks.useListDetailVault).toHaveBeenCalledWith(1, mocks.app.refresh);
    expect(mocks.buildListDetailModalProps).not.toHaveBeenCalled();
    expect(mocks.buildListDetailBodyProps).not.toHaveBeenCalled();
  });

  it('returns locked state with gate callbacks for a closed vault', async () => {
    mocks.app.lockedListIds = new Set([1]);
    vaultResult.vault = { unlocked: false, wrongPassphrase: true };
    mocks.useListDetailVault.mockReturnValue(vaultResult);
    const { result } = await renderHook(() => useListDetailScreen());

    expect(result.current).toEqual({
      status: 'locked',
      vaultReady: true,
      wrongPassphrase: true,
      unlock: vaultResult.unlock,
      removeLock: vaultResult.removeLock,
    });
    expect(mocks.buildListDetailModalProps).not.toHaveBeenCalled();
    expect(mocks.buildListDetailBodyProps).not.toHaveBeenCalled();
  });

  it('returns loading while list items are not ready', async () => {
    itemsResult.itemsReady = false;
    mocks.useListDetailItems.mockReturnValue(itemsResult);
    const { result } = await renderHook(() => useListDetailScreen());

    expect(result.current).toEqual({ status: 'loading' });
    expect(mocks.buildListDetailModalProps).not.toHaveBeenCalled();
    expect(mocks.buildListDetailBodyProps).not.toHaveBeenCalled();
  });

  it('wires list-detail hooks and builds ready header, body and modal props', async () => {
    const { result } = await renderHook(() => useListDetailScreen());

    expect(mocks.useListDetailVault).toHaveBeenCalledWith(1, mocks.app.refresh);
    expect(mocks.useListDetailActions).toHaveBeenCalledWith({
      list: LIST,
      listId: 1,
      collections: mocks.app.collections,
      refresh: mocks.app.refresh,
      navigation: mocks.nav,
      vaultReady: true,
    });
    expect(mocks.useListDetailItems).toHaveBeenCalledWith({
      listId: 1,
      itemsByListId: mocks.app.itemsByListId,
      ensureListItems: mocks.app.ensureListItems,
      dataVersion: 0,
    });
    expect(mocks.useItemStore).toHaveBeenCalledWith({
      listId: 1,
      repoItems: itemsResult.repoItems,
      refresh: mocks.app.refresh,
      vault: vaultResult.vault,
    });
    expect(mocks.useMergeFlow).toHaveBeenCalledWith(expect.objectContaining({
      list: LIST,
      refresh: mocks.app.refresh,
      onMerged: expect.any(Function),
    }));
    expect(mocks.useListDetailItemControls).toHaveBeenCalledWith({
      list: LIST,
      items: storeResult.items,
      store: storeResult,
      refresh: mocks.app.refresh,
      navigation: mocks.nav,
      listFormat: { currency: 'none', amountFormat: 'plain' },
      locked: false,
      keyboardOpen: false,
      notice: undefined,
    });
    expect(mocks.useListDetailLockSubmit).toHaveBeenCalledWith({
      locked: false,
      changePassphrase: vaultResult.changePassphrase,
      lockList: vaultResult.lockList,
      setLockModalVisible: actionsResult.setLockModalVisible,
      markPassphraseChanged: actionsResult.markPassphraseChanged,
      refresh: mocks.app.refresh,
    });
    expect(mocks.buildListDetailModalProps).toHaveBeenCalledWith(expect.objectContaining({
      list: LIST,
      actions: actionsResult,
      merge: mergeResult,
      select: controlsResult.select,
      editing: controlsResult.editing,
      sort: controlsResult.sort,
      clipboard: controlsResult.clipboard,
      batch: controlsResult.batch,
      submitLock,
      locked: false,
      done: 0,
    }));
    expect(mocks.buildListDetailBodyProps).toHaveBeenCalledWith(expect.objectContaining({
      header: expect.anything(),
      itemCount: 1,
      listIcon: LIST.icon,
      listId: 1,
      labels: en,
    }));
    expect(result.current).toEqual({
      status: 'ready',
      bodyProps: { body: true },
      modalProps: { modal: true },
    });

    const bodyCall = mocks.buildListDetailBodyProps.mock.calls.at(-1)?.[0] as { header: ReactNode };
    const header = await render(<>{bodyCall.header}</>);
    expect(header.getByTestId('list-detail-header')).toBeTruthy();
    expect(mocks.headerProps).toMatchObject({
      list: LIST,
      done: 0,
      total: 1,
      pct: 0,
      countPercentText: '0%',
      valueProgress: null,
      copiedAction: null,
      copiedToName: null,
      keyboardOpen: false,
      locked: false,
      hasItems: true,
      onLock: actionsResult.openLock,
    });
  });

  it('transitions from locked to ready and updates list props on rerender', async () => {
    mocks.app.lockedListIds = new Set([1]);
    vaultResult.vault = { unlocked: false, wrongPassphrase: false };
    mocks.useListDetailVault.mockReturnValue(vaultResult);
    const { result, rerender } = await renderHook(
      (_props: Record<string, never>) => useListDetailScreen(),
      { initialProps: {} },
    );
    expect(result.current.status).toBe('locked');

    vaultResult.vault = { unlocked: true, wrongPassphrase: false };
    mocks.useListDetailVault.mockReturnValue(vaultResult);
    await rerender({});
    expect(result.current.status).toBe('ready');
    expect(mocks.buildListDetailModalProps).toHaveBeenCalledWith(expect.objectContaining({
      list: LIST,
    }));

    mocks.route.params = { listId: 2, notice: 'moved' };
    mocks.app.lists = [LIST, TARGET];
    await rerender({});
    expect(mocks.useListDetailVault).toHaveBeenLastCalledWith(2, mocks.app.refresh);
    expect(mocks.buildListDetailModalProps).toHaveBeenLastCalledWith(expect.objectContaining({
      list: TARGET,
    }));
    const bodyCall = mocks.buildListDetailBodyProps.mock.calls.at(-1)?.[0] as { header: ReactNode };
    await render(<>{bodyCall.header}</>);
    expect(mocks.headerProps).toMatchObject({ list: TARGET });
  });
});
