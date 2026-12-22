import { flattenStyle } from '../helpers/style';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, fireEvent, userEvent, waitFor, act, within } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import ListDetailScreen from '../../src/screens/ListDetailScreen';
import {
  buildAppMock,
  resetAppStub,
  setCollections,
  setItemsByListId,
  setLists,
  setLockedListIds,
  getAppStub,
} from '../helpers/appStub';
import { resetStub } from '../helpers/configStub';

import { fireGridDragEnd, lastGrid } from '../mocks/react-native-sortables';
import type { CollectionWithCounts, Item, ListWithCounts } from '../../src/database/types';
import type { UnlockedItems } from '../../src/database/repositories/vaultRepo';
import { darkColors } from '../../src/constants/themes';
import { ITEM_LIST_EDGE_GAP } from '../../src/constants/layout';
import { ALPHA_SELECTED } from '../../src/components/componentStyles';
import { withAlpha } from '../../src/utils/color';

const { itemRepositoryMock, listRepositoryMock, vaultRepositoryMock, selectMocks, nav, routeParams, photoMocks, clipboardMock } = vi.hoisted(() => ({
  itemRepositoryMock: {
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
    toggle: vi.fn(),
    reorder: vi.fn(),
    setAllChecked: vi.fn(),
    deleteCompleted: vi.fn(),
    duplicateItems: vi.fn(),
    mergeInto: vi.fn(),
  },
  listRepositoryMock: {
    delete: vi.fn(),
    deleteMany: vi.fn(),
    reorder: vi.fn(),
    moveToCollection: vi.fn(),
    removeFromCollection: vi.fn(),
  },
  vaultRepositoryMock: {
    lock: vi.fn(),
    unlock: vi.fn(async (): Promise<UnlockedItems> => []),
    changePassphrase: vi.fn(async () => {}),
    saveUnlocked: vi.fn(),
    removeLock: vi.fn(),
    readPlainItems: vi.fn(async (): Promise<UnlockedItems> => []),
    listIds: vi.fn(async () => []),
    exists: vi.fn(async () => false),
    meta: vi.fn(async () => null),
  },
  selectMocks: {
    selectMode: false,
    selectedIds: new Set<number>(),
    toggleSelectMode: vi.fn(),
    toggleSelectAll: vi.fn(),
    setSelection: vi.fn(),
    reconcileSelection: vi.fn(),
  },
  routeParams: { value: { listId: 1 } as { listId: number; notice?: 'merged' } },
  photoMocks: {
    photos: [] as string[],
    setPhotos: vi.fn(),
    handleTakePhoto: vi.fn(),
    handlePickFromGallery: vi.fn(),
    handleRemovePhoto: vi.fn(),
    finalizePhotos: vi.fn(async () => {}),
    discardPhotos: vi.fn(async () => {}),
    syncBaseline: vi.fn(),
  },
  nav: {
    setOptions: vi.fn(),
    navigate: vi.fn(),
    goBack: vi.fn(),
    replace: vi.fn(),
    popToTop: vi.fn(),
    dispatch: vi.fn(),
  },
  clipboardMock: {
    setStringAsync: vi.fn(async () => true),
  },
}));

const vaultAvailability = vi.hoisted(() => ({ available: true }));
const scrollMocks = vi.hoisted(() => ({
  registerRow: vi.fn(),
  requestReveal: vi.fn(),
  onScroll: vi.fn(),
  onLayout: vi.fn(),
  onContentSizeChange: vi.fn(),
}));

vi.mock('../../src/utils/vaultCrypto', async () => {
  const actual =
    await vi.importActual<typeof import('../../src/utils/vaultCrypto')>('../../src/utils/vaultCrypto');
  return { ...actual, isVaultAvailable: () => vaultAvailability.available };
});

vi.mock('../../src/database', () => ({
  itemRepo: itemRepositoryMock,
  listRepo: listRepositoryMock,
  vaultRepo: vaultRepositoryMock,
}));

vi.mock('expo-clipboard', () => ({
  setStringAsync: clipboardMock.setStringAsync,
}));

vi.mock('../../src/hooks/useItemPhotos', () => ({
  useItemPhotos: () => ({
    photos: photoMocks.photos,
    setPhotos: photoMocks.setPhotos,
    handleTakePhoto: photoMocks.handleTakePhoto,
    handlePickFromGallery: photoMocks.handlePickFromGallery,
    handleRemovePhoto: photoMocks.handleRemovePhoto,
    finalizePhotos: photoMocks.finalizePhotos,
    discardPhotos: photoMocks.discardPhotos,
    syncBaseline: photoMocks.syncBaseline,
  }),
}));

vi.mock('../../src/hooks/useItemScroll', () => ({
  useItemScroll: () => ({
    registerRow: scrollMocks.registerRow,
    requestReveal: scrollMocks.requestReveal,
    onScroll: scrollMocks.onScroll,
    onLayout: scrollMocks.onLayout,
    onContentSizeChange: scrollMocks.onContentSizeChange,
  }),
}));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

vi.mock('../../src/hooks/useSelectMode', () => ({
  useSelectMode: () => ({
    selectMode: selectMocks.selectMode,
    selectedIds: selectMocks.selectedIds,
    toggleItem: vi.fn(),
    allSelected: vi.fn(() => false),
    setSelection: selectMocks.setSelection,
    toggleSelectAll: selectMocks.toggleSelectAll,
    toggleSelectMode: selectMocks.toggleSelectMode,
    exitSelectMode: vi.fn(),
    deleteConfirmVisible: false,
    openDeleteConfirm: vi.fn(),
    closeDeleteConfirm: vi.fn(),
    confirmDelete: vi.fn(),
    reconcileSelection: selectMocks.reconcileSelection,
  }),
}));

const keyboardHeight = vi.hoisted(() => ({ value: 0 }));
vi.mock('../../src/hooks/useKeyboardHeight', () => ({
  useKeyboardHeight: () => keyboardHeight.value,
}));

vi.mock('@react-navigation/native', async () => {
  const React = await import('react');
  return {
    useRoute: () => ({ params: routeParams.value }),
    useNavigation: () => nav,
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(cb, [cb]);
    },
    CommonActions: {
      reset: (payload: unknown) => ({ type: 'RESET', payload }),
    },
  };
});

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  collection_id: null,
  created_at: '2026-01-02 09:30:00',
  updated_at: '2026-02-03 14:05:00',
  position: 0,
  pinned: 0,
  kind: 'standard',
  total: 5,
  completed: 2,
};

const OTHER_LIST: ListWithCounts = {
  id: 2,
  name: 'Recipes',
  color: '#34D399',
  icon: 'restaurant-outline',
  collection_id: null,
  created_at: 'x',
  position: 1,
  pinned: 0,
  kind: 'standard',
  total: 1,
  completed: 0,
};

const COLLECTION: CollectionWithCounts = {
  id: 7,
  name: 'Kitchen',
  color: '#A855F7',
  icon: 'folder-outline',
  created_at: 'x',
  position: 0,
  pinned: 0,
  total: 0,
  completed: 0,
};

const GARDEN: CollectionWithCounts = {
  ...COLLECTION,
  id: 8,
  name: 'Garden',
  icon: 'leaf-outline',
  position: 1,
};

const ITEMS: Item[] = [
  { id: 1, list_id: 1, name: 'Milk', checked: 1, note: null, position: 0, created_at: 'x', updated_at: 'x', pictures: null, amount_minor: null, quantity: 0 },
  { id: 2, list_id: 1, name: 'Eggs', checked: 0, note: 'free-range', position: 1, created_at: 'x', updated_at: 'x', pictures: null, amount_minor: null, quantity: 0 },
];

const NEW_ITEM: Item = {
  id: 9,
  list_id: 1,
  name: 'Tea',
  checked: 0,
  note: null,
  position: 2,
  created_at: 'x',
  updated_at: 'x',
  pictures: null,
  amount_minor: null,
  quantity: 0,
};

describe('ListDetailScreen', () => {
  beforeEach(() => {
    resetStub();
    resetAppStub();
    keyboardHeight.value = 0;
    scrollMocks.registerRow.mockClear();
    scrollMocks.requestReveal.mockClear();
    scrollMocks.onScroll.mockClear();
    scrollMocks.onLayout.mockClear();
    scrollMocks.onContentSizeChange.mockClear();
    itemRepositoryMock.create.mockReset();
    itemRepositoryMock.update.mockReset();
    itemRepositoryMock.delete.mockReset();
    itemRepositoryMock.deleteMany.mockReset();
    itemRepositoryMock.toggle.mockReset();
    itemRepositoryMock.setAllChecked.mockReset();
    itemRepositoryMock.deleteCompleted.mockReset();
    itemRepositoryMock.duplicateItems.mockReset();
    itemRepositoryMock.mergeInto.mockReset();
    itemRepositoryMock.create.mockResolvedValue({});
    itemRepositoryMock.update.mockResolvedValue(undefined);
    itemRepositoryMock.delete.mockResolvedValue(undefined);
    itemRepositoryMock.deleteMany.mockResolvedValue(undefined);
    itemRepositoryMock.toggle.mockResolvedValue(undefined);
    itemRepositoryMock.setAllChecked.mockResolvedValue(undefined);
    itemRepositoryMock.deleteCompleted.mockResolvedValue(undefined);
    itemRepositoryMock.duplicateItems.mockResolvedValue(undefined);
    itemRepositoryMock.mergeInto.mockResolvedValue(undefined);
    listRepositoryMock.delete.mockReset();
    listRepositoryMock.delete.mockResolvedValue(undefined);
    listRepositoryMock.moveToCollection.mockReset();
    listRepositoryMock.moveToCollection.mockResolvedValue(undefined);
    listRepositoryMock.removeFromCollection.mockReset();
    listRepositoryMock.removeFromCollection.mockResolvedValue(undefined);
    selectMocks.toggleSelectMode.mockReset();
    selectMocks.toggleSelectAll.mockReset();
    selectMocks.setSelection.mockReset();
    selectMocks.selectMode = false;
    selectMocks.selectedIds = new Set();
    nav.setOptions.mockReset();
    nav.goBack.mockReset();
    nav.replace.mockReset();
    nav.popToTop.mockReset();
    nav.dispatch.mockReset();
    nav.navigate.mockReset();
    routeParams.value = { listId: 1 };
    clipboardMock.setStringAsync.mockReset();
    clipboardMock.setStringAsync.mockResolvedValue(true);
    photoMocks.photos = [];
    photoMocks.setPhotos.mockClear();
    photoMocks.discardPhotos.mockClear();
    photoMocks.finalizePhotos.mockClear();
    vaultRepositoryMock.unlock.mockReset();
    vaultRepositoryMock.unlock.mockResolvedValue([]);
    vaultRepositoryMock.changePassphrase.mockReset();
    vaultRepositoryMock.changePassphrase.mockResolvedValue(undefined);
    vaultRepositoryMock.lock.mockReset();
    vaultRepositoryMock.lock.mockResolvedValue(undefined);
    vaultRepositoryMock.removeLock.mockReset();
    vaultRepositoryMock.removeLock.mockResolvedValue(undefined);
    vaultRepositoryMock.readPlainItems.mockReset();
    vaultRepositoryMock.readPlainItems.mockResolvedValue([]);
    vaultAvailability.available = true;
    setLists([LIST]);
    setItemsByListId(new Map([[1, ITEMS]]));
  });

  it('renders the list header with name and progress', async () => {
    const view = await render(<ListDetailScreen />);
    expect(await view.findByText('Groceries')).toBeTruthy();
    expect(await view.findByText('1/2')).toBeTruthy();
    expect(view.getByText('cart-outline')).toBeTruthy();
  });

  it('renders each item in position order', async () => {
    const view = await render(<ListDetailScreen />);
    expect(await view.findByText('Milk')).toBeTruthy();
    expect(view.getByText('Eggs')).toBeTruthy();
    expect(view.getByText('free-range')).toBeTruthy();
  });

  it('toggles an item via the repository on row press', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await user.press(await view.findByText('Eggs'));
    await waitFor(() => expect(itemRepositoryMock.toggle).toHaveBeenCalledWith(2));
  });

  it('adds a bottom padding gap equal to the keyboard height (Android)', async () => {
    keyboardHeight.value = 320;
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    expect(flattenStyle(view.getByTestId('list-body').props.style).paddingBottom).toBe(320);
    // The batch toolbar is hidden while typing, so the list supplies the gap.
    expect(view.queryByLabelText('Sort items: Manual')).toBeNull();
    expect(flattenStyle(view.getByTestId('item-list').props.contentContainerStyle).paddingTop).toBe(
      ITEM_LIST_EDGE_GAP,
    );
  });

  it('keeps the toolbar gap and no list top pad with the keyboard closed', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    expect(view.getByLabelText('Sort items: Manual')).toBeTruthy();
    expect(flattenStyle(view.getByTestId('item-list').props.contentContainerStyle).paddingTop).toBeUndefined();
  });

  it('leaves no bottom gap when the keyboard is hidden', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    expect(flattenStyle(view.getByTestId('list-body').props.style).paddingBottom).toBeUndefined();
  });

  it('renders the header and toolbar in a sticky block outside the items scroll view', async () => {
    setLists([LIST, OTHER_LIST]);
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    // Header + toolbar live in the sticky block...
    const sticky = view.getByTestId('list-sticky');
    expect(sticky).toBeTruthy();
    expect(view.getByLabelText('Sort items: Manual')).toBeTruthy();
    // ...and the item rows are rendered as siblings outside it.
    expect(view.getByText('Milk')).toBeTruthy();
  });

  it('adds a new item at the end of the list', async () => {
    itemRepositoryMock.create.mockResolvedValueOnce(NEW_ITEM);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.type(view.getByLabelText('Add an item...'), '  Tea  ');
    await user.press(view.getByLabelText('Add'));

    await waitFor(() =>
      expect(itemRepositoryMock.create).toHaveBeenCalledWith({
        list_id: 1,
        name: 'Tea',
        note: null,
        pictures: null,
        checked: 0,
        amount_minor: null,
        quantity: 0,
      }));

    expect(scrollMocks.requestReveal).toHaveBeenCalledWith(NEW_ITEM.id);
    fireEvent(view.getByTestId('item-list'), 'contentSizeChange', {
      nativeEvent: { contentSize: { width: 375, height: 900 } },
    });
    expect(scrollMocks.onContentSizeChange).toHaveBeenCalledTimes(1);
  });

  it('rejects adding a duplicate item name', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.type(view.getByLabelText('Add an item...'), 'milk');
    await user.press(view.getByLabelText('Add'));

    expect(await view.findByText('An item with this name already exists')).toBeTruthy();
    expect(flattenStyle(view.getByLabelText('Add an item...').props.style).borderColor).toBe(darkColors.red);
    expect(itemRepositoryMock.create).not.toHaveBeenCalled();
    expect(scrollMocks.requestReveal).not.toHaveBeenCalled();
  });

  it('rejects an empty item name', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    const user = userEvent.setup();
    await user.press(view.getByLabelText('Add'));

    expect(await view.findByText('Name is required')).toBeTruthy();
    expect(flattenStyle(view.getByLabelText('Add an item...').props.style).borderColor).toBe(darkColors.red);
    expect(itemRepositoryMock.create).not.toHaveBeenCalled();
  });

  it('expands and collapses the details area with the toggle', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(view.queryByLabelText('Note')).toBeNull();

    await user.press(view.getByLabelText('Toggle details'));
    expect(await view.findByLabelText('Note')).toBeTruthy();

    await user.press(view.getByLabelText('Toggle details'));
    expect(view.queryByLabelText('Note')).toBeNull();
  });

  it('hides the char counters in the add composer', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(view.queryByText('0/200')).toBeNull();

    await user.type(view.getByLabelText('Add an item...'), 'Tea');
    expect(view.queryByText('3/200')).toBeNull();

    await user.press(view.getByLabelText('Toggle details'));
    expect(view.queryByText('0/2000')).toBeNull();
  });

  it('hints at the add name limit without error styling at the max length', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.type(view.getByLabelText('Add an item...'), 'a'.repeat(200));
    const input = view.getByLabelText('Add an item...');
    expect(flattenStyle(input.props.style).borderColor).toBe(darkColors.border);
    expect(input.props.accessibilityHint).toBe('Maximum length reached');
  });

  it('shows char counters in the edit modal', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getAllByLabelText('Edit item')[1]);

    expect(await view.findByText('4/200')).toBeTruthy();
    expect(view.getByText('10/2000')).toBeTruthy();
  });

  it('shows the note preview and opens the full note viewer', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(view.getByText('free-range')).toBeTruthy();

    await user.press(view.getByLabelText('View note'));
    expect(await view.findByLabelText('Close')).toBeTruthy();
  });

  it('shows the photo section inside the expanded details area', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(view.queryByLabelText('Add photo')).toBeNull();

    fireEvent.press(view.getByLabelText('Toggle details'));
    expect(await view.findByLabelText('Add photo')).toBeTruthy();
  });

  it('adds a new item with photos, serializing them for storage', async () => {
    photoMocks.photos = ['data:image/png;base64,AA'];
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Toggle details'));
    await user.type(view.getByLabelText('Add an item...'), 'Tea');
    await user.press(view.getByLabelText('Add'));

    await waitFor(() =>
      expect(itemRepositoryMock.create).toHaveBeenCalledWith({
        list_id: 1,
        name: 'Tea',
        note: null,
        pictures: '["data:image/png;base64,AA"]',
        checked: 0,
        amount_minor: null,
        quantity: 0,
      }));
    expect(photoMocks.setPhotos).toHaveBeenCalledWith([]);
  });

  it('adds a new item with a note', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Toggle details'));
    await user.type(view.getByLabelText('Add an item...'), 'Tea');
    await user.type(await view.findByLabelText('Note'), 'green tea');
    await user.press(view.getByLabelText('Add'));

    await waitFor(() =>
      expect(itemRepositoryMock.create).toHaveBeenCalledWith({
        list_id: 1,
        name: 'Tea',
        note: 'green tea',
        pictures: null,
        checked: 0,
        amount_minor: null,
        quantity: 0,
      }));
  });

  it('clears and collapses the details area after adding', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Toggle details'));
    await user.type(view.getByLabelText('Add an item...'), 'Tea');
    await user.type(await view.findByLabelText('Note'), 'green tea');
    await user.press(view.getByLabelText('Add'));

    await waitFor(() => expect(itemRepositoryMock.create).toHaveBeenCalled());
    expect(view.queryByLabelText('Note')).toBeNull();
    expect(view.getByLabelText('Add an item...').props.value).toBe('');
  });

  it('updates an item in the edit modal', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getAllByLabelText('Edit item')[1]);

    const nameInput = await view.findByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Eggs (brown)');
    const noteInput = view.getByLabelText('Note');
    await user.clear(noteInput);
    await user.type(noteInput, 'from the market');
    await user.press(view.getByLabelText('Save'));

    await waitFor(() =>
      expect(itemRepositoryMock.update).toHaveBeenCalledWith(2, { name: 'Eggs (brown)', note: 'from the market', pictures: null, amount_minor: null, quantity: 0 }));
  });

  it('updates an item with photos in the edit modal', async () => {
    photoMocks.photos = ['data:image/png;base64,BB'];
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getAllByLabelText('Edit item')[1]);
    await view.findByLabelText('Name');

    await user.press(view.getByLabelText('Save'));
    await waitFor(() =>
      expect(itemRepositoryMock.update).toHaveBeenCalledWith(2, { name: 'Eggs', note: 'free-range', pictures: '["data:image/png;base64,BB"]', amount_minor: null, quantity: 0 }));
  });

  it('deletes an item only after confirmation', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getAllByLabelText('Edit item')[0]);
    await view.findByLabelText('Name');

    await user.press(view.getByLabelText('Delete'));
    expect(await view.findByText('Delete this item?')).toBeTruthy();
    expect(itemRepositoryMock.delete).not.toHaveBeenCalled();

    await user.press(view.getByLabelText('Delete'));
    await waitFor(() => expect(itemRepositoryMock.delete).toHaveBeenCalledWith(1));
    await waitFor(() => expect(photoMocks.discardPhotos).toHaveBeenCalledTimes(1));
  });

  it('keeps unsaved photos and the edit modal open when deleting fails', async () => {
    itemRepositoryMock.delete.mockRejectedValueOnce(new Error('delete failed'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getAllByLabelText('Edit item')[0]);
    await view.findByLabelText('Name');

    await user.press(view.getByLabelText('Delete'));
    await user.press(view.getByLabelText('Delete'));
    await waitFor(() => expect(itemRepositoryMock.delete).toHaveBeenCalledWith(1));
    await waitFor(() => expect(errorSpy).toHaveBeenCalled());

    expect(photoMocks.discardPhotos).not.toHaveBeenCalled();
    expect(view.getByLabelText('Name')).toBeTruthy();
    errorSpy.mockRestore();
  });

  it('shows the empty state when the list has no items', async () => {
    setItemsByListId(new Map([[1, []]]));
    const view = await render(<ListDetailScreen />);
    expect(await view.findByText('No items yet')).toBeTruthy();
    expect(view.getByText('Type below to add your first item')).toBeTruthy();
    expect(view.getByText('0/0')).toBeTruthy();
    // The empty-icon uses theme ink, never the list colour (readability).
    const emptyIcon = view
      .getAllByText('cart-outline')
      .find(icon => icon.props.color === darkColors.textSecondary);
    expect(emptyIcon).toBeTruthy();
  });

  it('hides the header actions and batch toolbar while the keyboard is open', async () => {
    keyboardHeight.value = 300;
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    expect(view.queryByTestId('header-actions-row')).toBeNull();
    expect(view.queryByTestId('list-batch-area')).toBeNull();
    expect(view.getByTestId('add-item-bar')).toBeTruthy();
    expect(view.getByTestId('list-header-surface')).toBeTruthy();
  });

  it('keeps the item batch toolbar outside the header surface card', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    const header = view.getByTestId('list-header-surface');
    const style = flattenStyle(header.props.style);
    expect(style.backgroundColor).toBe(darkColors.surface);
    expect(style.borderBottomWidth).toBe(1);
    expect(style.borderBottomColor).toBe(darkColors.border);
    expect(within(header).queryByLabelText('Complete all')).toBeNull();
    expect(within(view.getByTestId('list-batch-area')).getByLabelText('Complete all')).toBeTruthy();
  });

  it('shows complete all, uncomplete all and clear completed buttons when the list has items', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(view.getByLabelText('Complete all')).toBeTruthy();
    expect(view.getByLabelText('Uncomplete all')).toBeTruthy();
    expect(view.getByLabelText('Clear completed')).toBeTruthy();
  });

  it('colors None like the active All action when something is completed', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    const none = within(view.getByLabelText('Uncomplete all')).getByText('None');
    expect(flattenStyle(none.props.style).color).toBe(darkColors.primary);
  });

  it('colors None as secondary when nothing is completed', async () => {
    setItemsByListId(new Map([[1, [{ ...ITEMS[0], checked: 0 }, ITEMS[1]]]]));
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    const none = within(view.getByLabelText('Uncomplete all')).getByText('None');
    expect(flattenStyle(none.props.style).color).toBe(darkColors.textSecondary);
  });

  it('hides the batch toolbar when the list has no items', async () => {
    setItemsByListId(new Map([[1, []]]));
    const view = await render(<ListDetailScreen />);
    await view.findByText('No items yet');
    expect(view.queryByLabelText('Complete all')).toBeNull();
    expect(view.queryByLabelText('Uncomplete all')).toBeNull();
    expect(view.queryByLabelText('Clear completed')).toBeNull();
  });

  it('hides the batch toolbar while searching', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(view.getByLabelText('Complete all')).toBeTruthy();

    const opts = lastHeaderRight() as { headerRight?: () => ReactElement } | undefined;
    const headerTree = await render(opts!.headerRight!());
    fireEvent.press(headerTree.getByLabelText('Search'));
    await view.findByPlaceholderText('Search items...', {}, { timeout: 2000 });
    expect(view.queryByLabelText('Complete all')).toBeNull();
    expect(view.queryByLabelText('Uncomplete all')).toBeNull();
  });

  it('selects all visible items with the select-all row', async () => {
    selectMocks.selectMode = true;
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    const row = await view.findByTestId('select-all-row');
    expect(within(row).getByText('2 items')).toBeTruthy();
    expect(flattenStyle(view.getByTestId('item-list').props.contentContainerStyle).paddingTop).toBe(
      ITEM_LIST_EDGE_GAP,
    );

    fireEvent.press(row);
    expect(selectMocks.toggleSelectAll).toHaveBeenCalledWith([1, 2]);
  });

  it('keeps search visible and filters the select-all set in select mode', async () => {
    selectMocks.selectMode = true;
    const view = await renderWithHeader();
    fireEventPress(view, 'Search');
    const searchInput = await view.findByPlaceholderText('Search items...', {}, { timeout: 2000 });
    await act(async () => {
      searchInput.props.onChangeText('Milk');
    });

    await waitFor(() => expect(view.queryByText('Eggs')).toBeNull());
    const row = await view.findByTestId('select-all-row');
    expect(within(row).getByText('1 item')).toBeTruthy();
    await fireEvent.press(row);
    expect(selectMocks.toggleSelectAll).toHaveBeenCalledWith([1]);
  });

  it('ignores complete all when every item is already completed', async () => {
    setItemsByListId(new Map([[1, [ITEMS[0], { ...ITEMS[1], checked: 1 }]]]));
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Complete all'));
    expect(itemRepositoryMock.setAllChecked).not.toHaveBeenCalled();
  });

  it('checks every item when complete all is pressed', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Complete all'));
    await waitFor(() => expect(itemRepositoryMock.setAllChecked).toHaveBeenCalledWith(1, true));
  });

  it('unchecks every item when uncomplete all is pressed', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Uncomplete all'));
    await waitFor(() => expect(itemRepositoryMock.setAllChecked).toHaveBeenCalledWith(1, false));
  });

  it('ignores uncomplete all when nothing is checked', async () => {
    setItemsByListId(new Map([[1, [{ ...ITEMS[0], checked: 0 }, ITEMS[1]]]]));
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Uncomplete all'));
    expect(itemRepositoryMock.setAllChecked).not.toHaveBeenCalled();
  });

  it('ignores clear completed when nothing is completed', async () => {
    setItemsByListId(new Map([[1, [{ ...ITEMS[0], checked: 0 }, ITEMS[1]]]]));
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Clear completed'));
    expect(view.queryByText(/completed item/)).toBeNull();
    expect(itemRepositoryMock.deleteCompleted).not.toHaveBeenCalled();
  });

  it('clears completed items only after confirmation', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Clear completed'));

    expect(await view.findByText('Delete 1 completed item?')).toBeTruthy();
    expect(itemRepositoryMock.deleteCompleted).not.toHaveBeenCalled();

    await user.press(view.getByLabelText('Delete'));
    await waitFor(() => expect(itemRepositoryMock.deleteCompleted).toHaveBeenCalledWith(1));
  });

  it('registers a select toggle in the header and exits select mode on press', async () => {
    const header = await renderHeader();
    expect(header.getByLabelText('Enter select mode')).toBeTruthy();
    fireEventPress(header, 'Enter select mode');
    expect(selectMocks.toggleSelectMode).toHaveBeenCalled();
  });

  it('registers search and select toggles side by side in the header', async () => {
    const header = await renderHeader();
    expect(header.getByLabelText('Search')).toBeTruthy();
    expect(header.getByLabelText('Enter select mode')).toBeTruthy();
  });

  it('has no header actions when the list has no items', async () => {
    setItemsByListId(new Map([[1, []]]));
    await render(<ListDetailScreen />);
    const calls = nav.setOptions.mock.calls;
    const lastSetOptions = calls[calls.length - 1]?.[0];
    expect(lastSetOptions?.headerRight).toBeUndefined();
  });

  it('navigates to Edit List when the header pencil is pressed', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await userEvent.setup().press(view.getByLabelText('Edit list'));
    expect(nav.navigate).toHaveBeenCalledWith('EditList', { listId: 1 });
  });

  it('shows copy icons only when the list has items', async () => {
    setItemsByListId(new Map([[1, []]]));
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('No items yet');
    expect(view.queryByLabelText('Copy list')).toBeNull();
    expect(view.queryByLabelText('Copy list with notes')).toBeNull();

    await user.press(view.getByLabelText('More actions'));
    expect(view.queryByLabelText('Copy items to another list')).toBeNull();
  });

  it('copies item names without notes via the simple copy action', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Copy list'));
    await waitFor(() =>
      expect(clipboardMock.setStringAsync).toHaveBeenCalledWith('Groceries\n\n✅ Milk\nEggs'));
  });

  it('copies item names and notes via the full copy action', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Copy list with notes'));
    await waitFor(() =>
      expect(clipboardMock.setStringAsync).toHaveBeenCalledWith('Groceries\n\n✅ Milk\nEggs — free-range'));
  });

  it('shows a specific confirmation after the simple copy', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Copy list'));
    expect(await view.findByText('List copied')).toBeTruthy();
  });

  it('shows a specific confirmation after the full copy', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('Copy list with notes'));
    expect(await view.findByText('List + notes copied')).toBeTruthy();
  });

  it('shows the copy confirmation in a reserved slot under the actions', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    // The slot is reserved before any message, so its height never changes.
    expect(view.getByTestId('header-feedback')).toBeTruthy();
    expect(within(view.getByTestId('header-actions-row')).queryByText('List copied')).toBeNull();

    await user.press(view.getByLabelText('Copy list'));
    expect(await view.findByText('List copied')).toBeTruthy();
    expect(within(view.getByTestId('header-feedback')).getByText('List copied')).toBeTruthy();
    expect(within(view.getByTestId('header-actions-row')).queryByText('List copied')).toBeNull();
  });

  it('opens the list picker excluding the current list when copy-to-list is pressed', async () => {
    const user = userEvent.setup();
    const other: ListWithCounts = {
      id: 2,
      name: 'Work Tasks',
      color: '#34D399',
      icon: 'briefcase-outline',
      collection_id: null,
      created_at: 'x',
      position: 1,
      pinned: 0,
      kind: 'standard',
      total: 2,
      completed: 0,
    };
    setLists([LIST, other]);
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Copy items to another list'));

    expect(await view.findByLabelText('Work Tasks')).toBeTruthy();
    expect(view.queryByLabelText('Groceries')).toBeNull();
  });

  it('excludes locked lists from the copy picker', async () => {
    const user = userEvent.setup();
    const unlocked: ListWithCounts = {
      id: 2,
      name: 'Work Tasks',
      color: '#34D399',
      icon: 'briefcase-outline',
      collection_id: null,
      created_at: 'x',
      position: 1,
      pinned: 0,
      kind: 'standard',
      total: 2,
      completed: 0,
    };
    const locked: ListWithCounts = { ...unlocked, id: 3, name: 'Secret' };
    setLists([LIST, unlocked, locked]);
    setLockedListIds([3]);
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Copy items to another list'));

    expect(await view.findByLabelText('Work Tasks')).toBeTruthy();
    expect(view.queryByLabelText('Secret')).toBeNull();
  });

  it('excludes locked lists from the merge picker', async () => {
    const user = userEvent.setup();
    const unlocked: ListWithCounts = {
      id: 2,
      name: 'Work Tasks',
      color: '#34D399',
      icon: 'briefcase-outline',
      collection_id: null,
      created_at: 'x',
      position: 1,
      pinned: 0,
      kind: 'standard',
      total: 2,
      completed: 0,
    };
    const locked: ListWithCounts = { ...unlocked, id: 3, name: 'Secret' };
    setLists([LIST, unlocked, locked]);
    setLockedListIds([3]);
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Merge into…'));

    expect(await view.findByLabelText('Work Tasks')).toBeTruthy();
    expect(view.queryByLabelText('Secret')).toBeNull();
  });

  it('copies all items into a chosen list and confirms with a feedback label', async () => {
    const user = userEvent.setup();
    const other: ListWithCounts = {
      id: 2,
      name: 'Work Tasks',
      color: '#34D399',
      icon: 'briefcase-outline',
      collection_id: null,
      created_at: 'x',
      position: 1,
      pinned: 0,
      kind: 'standard',
      total: 2,
      completed: 0,
    };
    setLists([LIST, other]);
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Copy items to another list'));

    await user.press(await view.findByLabelText('Work Tasks'));
    await waitFor(() => expect(itemRepositoryMock.duplicateItems).toHaveBeenCalledWith(1, 2));
    expect(await view.findByText('Items copied into "Work Tasks"')).toBeTruthy();
  });

  it('hides copy-to-list when there is no other list', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));

    expect(view.queryByLabelText('Copy items to another list')).toBeNull();
    expect(view.getByLabelText('Copy list')).toBeTruthy();
    expect(view.getByLabelText('Copy list with notes')).toBeTruthy();
  });

  it('shows copy-to-list in the actions menu when another list exists', async () => {
    setLists([LIST, OTHER_LIST]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));

    expect(view.getByLabelText('Copy items to another list')).toBeTruthy();
    expect(view.getByText('Keeps this list; adds its items to the one you pick')).toBeTruthy();
  });

  it('hides the move action when there is nowhere to move the list', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));

    expect(view.queryByLabelText('Move to collection')).toBeNull();
    expect(view.getByLabelText('Duplicate list')).toBeTruthy();
    expect(view.getByLabelText('Delete list')).toBeTruthy();
  });

  it('moves a standalone list into a chosen collection and stays on the list', async () => {
    setCollections([COLLECTION]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    getAppStub().refresh.mockClear();

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Move to collection'));
    await user.press(await view.findByLabelText('Kitchen'));

    await waitFor(() => expect(listRepositoryMock.moveToCollection).toHaveBeenCalledWith(1, 7));
    expect(listRepositoryMock.removeFromCollection).not.toHaveBeenCalled();
    await waitFor(() => expect(getAppStub().refresh).toHaveBeenCalled());
    expect(await view.findByText('Moved to "Kitchen"')).toBeTruthy();
    expect(view.getByText('Milk')).toBeTruthy();
    expect(nav.goBack).not.toHaveBeenCalled();
  });

  it('moves a list between collections and stays on the list', async () => {
    setCollections([COLLECTION, GARDEN]);
    setLists([{ ...LIST, collection_id: 7 }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Move to collection'));
    await user.press(await view.findByLabelText('Garden'));

    await waitFor(() => expect(listRepositoryMock.moveToCollection).toHaveBeenCalledWith(1, 8));
    expect(await view.findByText('Moved to "Garden"')).toBeTruthy();
    expect(view.getByText('Milk')).toBeTruthy();
    expect(nav.goBack).not.toHaveBeenCalled();
  });

  it('moves a list back to standalone and stays on the list', async () => {
    setCollections([COLLECTION]);
    setLists([{ ...LIST, collection_id: 7 }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Move to collection'));
    await user.press(await view.findByLabelText('Standalone / No collection'));

    await waitFor(() => expect(listRepositoryMock.removeFromCollection).toHaveBeenCalledWith(1));
    expect(listRepositoryMock.moveToCollection).not.toHaveBeenCalled();
    expect(await view.findByText('Moved to Lists')).toBeTruthy();
    expect(view.getByText('Milk')).toBeTruthy();
    expect(nav.goBack).not.toHaveBeenCalled();
  });

  it('shows the move action for a list in a collection even with no other collections', async () => {
    setLists([{ ...LIST, collection_id: 7 }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));

    expect(view.getByLabelText('Move to collection')).toBeTruthy();
  });

  it('does nothing when the chosen collection is the current one', async () => {
    setCollections([COLLECTION]);
    setLists([{ ...LIST, collection_id: 7 }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Move to collection'));
    await user.press(await view.findByLabelText('Kitchen'));

    expect(listRepositoryMock.moveToCollection).not.toHaveBeenCalled();
    expect(listRepositoryMock.removeFromCollection).not.toHaveBeenCalled();
    expect(view.queryByText(/Moved to/)).toBeNull();
    expect(nav.goBack).not.toHaveBeenCalled();
  });

  it('logs a failed move and stays on the list', async () => {
    setCollections([COLLECTION]);
    listRepositoryMock.moveToCollection.mockRejectedValueOnce(new Error('db error'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    getAppStub().refresh.mockClear();

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Move to collection'));
    await user.press(await view.findByLabelText('Kitchen'));

    await waitFor(() => expect(listRepositoryMock.moveToCollection).toHaveBeenCalledWith(1, 7));
    expect(errorSpy.mock.calls.map((call) => String(call[0])).some((line) => line.includes('move list'))).toBe(true);
    expect(getAppStub().refresh).not.toHaveBeenCalled();
    expect(view.queryByText(/Moved to/)).toBeNull();
    expect(nav.goBack).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('shows the actions menu with copy, move, merge, duplicate and delete', async () => {
    setCollections([COLLECTION]);
    setLists([LIST, OTHER_LIST]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));

    expect(await view.findByLabelText('Copy items to another list')).toBeTruthy();
    expect(view.getByText('Keeps this list; adds its items to the one you pick')).toBeTruthy();
    expect(view.getByLabelText('Move to collection')).toBeTruthy();
    expect(view.getByText('Move this list to a collection or back to Lists')).toBeTruthy();
    expect(view.getByLabelText('Merge into…')).toBeTruthy();
    expect(view.getByLabelText('Duplicate list')).toBeTruthy();
    expect(view.getByLabelText('Delete list')).toBeTruthy();
    expect(view.getByText('Creates a copy of this list with the same items')).toBeTruthy();
  });

  it('hides merge in the actions menu when there is no other list', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));

    expect(view.queryByLabelText('Merge into…')).toBeNull();
    expect(view.getByLabelText('Duplicate list')).toBeTruthy();
    expect(view.getByLabelText('Delete list')).toBeTruthy();
  });

  it('opens a duplicate draft from the actions menu', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Duplicate list'));

    expect(nav.navigate).toHaveBeenCalledWith('CreateList', { duplicateFromListId: 1 });
  });

  it('deletes the list after confirming from the actions menu', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    getAppStub().refresh.mockClear();

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Delete list'));
    expect(await view.findByText('Delete list?')).toBeTruthy();
    expect(listRepositoryMock.delete).not.toHaveBeenCalled();

    const buttons = view.getAllByLabelText('Delete list');
    await user.press(buttons[buttons.length - 1]);

    await waitFor(() => expect(listRepositoryMock.delete).toHaveBeenCalledWith(1));
    expect(getAppStub().refresh).toHaveBeenCalled();
    expect(nav.popToTop).toHaveBeenCalled();
  });

  it('cancelling the delete confirmation keeps the list', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Delete list'));
    await view.findByText('Delete list?');
    const cancels = view.getAllByLabelText('Cancel');
    await user.press(cancels[cancels.length - 1]);

    expect(listRepositoryMock.delete).not.toHaveBeenCalled();
    expect(nav.popToTop).not.toHaveBeenCalled();
    expect(view.getByText('Milk')).toBeTruthy();
  });

  it('merges into a chosen list from the actions menu and resets to the target', async () => {
    setLists([LIST, OTHER_LIST]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('More actions'));
    await user.press(view.getByLabelText('Merge into…'));
    await user.press(await view.findByLabelText('Recipes'));
    expect(await view.findByText('Merge 5 items into Recipes and delete Groceries?')).toBeTruthy();
    await user.press(view.getByLabelText('Merge'));

    await waitFor(() => expect(itemRepositoryMock.mergeInto).toHaveBeenCalledWith(1, 2));
    await waitFor(() => expect(nav.dispatch).toHaveBeenCalled());
    const action = nav.dispatch.mock.calls[0][0] as { payload: { routes: { name: string; params?: unknown }[] } };
    expect(action.payload.routes[0]).toEqual({ name: 'Home' });
    expect(action.payload.routes[1]).toEqual({
      name: 'ListDetail',
      params: { listId: 2, notice: 'merged' },
    });
  });

  it('reorders items through the repository when the grid drag ends', async () => {
    itemRepositoryMock.reorder = vi.fn().mockResolvedValue(undefined);
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    const grid = lastGrid();
    expect(grid?.sortEnabled).toBe(true);

    fireGridDragEnd({ data: [ITEMS[1], ITEMS[0]] });
    await waitFor(() => expect(itemRepositoryMock.reorder).toHaveBeenCalledWith(1, [2, 1]));
  });

  it('wires the items grid to the scroll container for drag auto-scroll', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    const grid = lastGrid();
    expect(grid?.scrollableRef).toBeTruthy();
    expect(grid?.autoScrollDirection).toBe('vertical');
    expect(grid?.autoScrollActivationOffset).toBe(90);
    expect(grid?.autoScrollMaxVelocity).toBe(1400);
  });

  it('inserts new rows without the scale-in layout animation', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    // A new item added while the compact bar's details collapse must not be
    // caught at the library's default 0.5 entering scale.
    expect(lastGrid()?.itemEntering).toBeNull();
    expect(lastGrid()?.itemExiting).toBeNull();
  });

  it('waits for the reorder write to settle before refreshing', async () => {
    let resolveReorder: () => void = () => {};
    itemRepositoryMock.reorder = vi.fn(
      () => new Promise<void>(resolve => { resolveReorder = resolve; }),
    );
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    getAppStub().refresh.mockClear();

    fireGridDragEnd({ data: [ITEMS[1], ITEMS[0]] });
    await waitFor(() => expect(itemRepositoryMock.reorder).toHaveBeenCalled());

    // The write has not resolved yet, so refresh must not have run.
    expect(getAppStub().refresh).not.toHaveBeenCalled();

    resolveReorder();
    await waitFor(() => expect(getAppStub().refresh).toHaveBeenCalled());
  });

  it('disables reordering when the list has a single item', async () => {
    setItemsByListId(new Map([[1, [ITEMS[0]]]]));
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(lastGrid()?.sortEnabled).toBe(false);
  });

  it('disables reordering while searching', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(lastGrid()?.sortEnabled).toBe(true);

    const opts = lastHeaderRight() as { headerRight?: () => ReactElement } | undefined;
    const headerTree = await render(opts!.headerRight!());
    fireEvent.press(headerTree.getByLabelText('Search'));
    const searchInput = await view.findByPlaceholderText('Search items...', {}, { timeout: 2000 });
    await act(async () => {
      searchInput.props.onChangeText('Milk');
    });
    await waitFor(() => expect(view.getByPlaceholderText('Search items...').props.value).toBe('Milk'));
    expect(lastGrid()?.sortEnabled).toBe(false);
  });

  it('shows the sort control when the list has items and hides it when empty', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(view.getByLabelText('Sort items: Manual')).toBeTruthy();
    expect(view.queryByText('Manual')).toBeNull();

    setItemsByListId(new Map([[1, []]]));
    const empty = await render(<ListDetailScreen />);
    await empty.findByText('No items yet');
    expect(empty.queryByLabelText(/Sort items/)).toBeNull();
  });

  it('hides the sort control while searching', async () => {
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(view.getByLabelText('Sort items: Manual')).toBeTruthy();

    const opts = lastHeaderRight() as { headerRight?: () => ReactElement } | undefined;
    const headerTree = await render(opts!.headerRight!());
    fireEvent.press(headerTree.getByLabelText('Search'));
    await view.findByPlaceholderText('Search items...', {}, { timeout: 2000 });
    expect(view.queryByLabelText(/Sort items/)).toBeNull();
  });

  it('sorts items by name ascending from the picker and disables drag', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    expect(lastGrid()?.data?.map(i => (i as Item).name)).toEqual(['Milk', 'Eggs']);

    await user.press(view.getByLabelText('Sort items: Manual'));
    await user.press(await view.findByLabelText('Name Ascending'));
    await user.press(await view.findByLabelText('Select'));

    await waitFor(() =>
      expect(view.getAllByText(/^(Milk|Eggs)$/).map(n => n.props.children as string)).toEqual(['Eggs', 'Milk']));
    const sortPill = view.getByLabelText('Sort items: Name Ascending');
    expect(sortPill).toBeTruthy();
    expect(view.queryByText('Name')).toBeNull();
  });

  it('fills the sort chip so it reads as a control, not a bulk action', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    const manual = flattenStyle(view.getByTestId('sort-chip').props.style);
    expect(manual.backgroundColor).toBe(darkColors.surface);
    expect(manual.borderColor).toBe(darkColors.border);

    await user.press(view.getByLabelText('Sort items: Manual'));
    await user.press(await view.findByLabelText('Name Ascending'));
    await user.press(await view.findByLabelText('Select'));

    await waitFor(() => expect(view.getByLabelText('Sort items: Name Ascending')).toBeTruthy());
    const active = flattenStyle(view.getByTestId('sort-chip').props.style);
    expect(active.backgroundColor).toBe(withAlpha(darkColors.primary, ALPHA_SELECTED));
    expect(active.borderColor).toBe(darkColors.primary);

    // The bulk actions stay transparent outline pills.
    expect(flattenStyle(view.getByLabelText('Complete all').props.style).backgroundColor).toBeUndefined();
  });

  it('sorts items by created descending from the picker', async () => {
    const orderedItems: Item[] = [
      { ...ITEMS[0], name: 'Old', created_at: '2020-01-01 00:00:00' },
      { ...ITEMS[1], name: 'New', created_at: '2026-01-01 00:00:00' },
    ];
    setItemsByListId(new Map([[1, orderedItems]]));
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Old');

    await user.press(view.getByLabelText('Sort items: Manual'));
    await user.press(await view.findByLabelText('Created Descending'));
    await user.press(await view.findByLabelText('Select'));

    await waitFor(() => expect(view.getByLabelText('Sort items: Created Descending')).toBeTruthy());
    await waitFor(() =>
      expect(view.getAllByText(/^(Old|New)$/).map(n => n.props.children as string)).toEqual(['New', 'Old']));
  });

  it('restores manual order and drag after picking Manual', async () => {
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Sort items: Manual'));
    await user.press(await view.findByLabelText('Name Ascending'));
    await user.press(await view.findByLabelText('Select'));
    await waitFor(() =>
      expect(view.getAllByText(/^(Milk|Eggs)$/).map(n => n.props.children as string)).toEqual(['Eggs', 'Milk']));

    await user.press(view.getByLabelText('Sort items: Name Ascending'));
    await user.press(await view.findByLabelText('Manual'));
    await user.press(await view.findByLabelText('Select'));

    await waitFor(() =>
      expect(view.getAllByText(/^(Milk|Eggs)$/).map(n => n.props.children as string)).toEqual(['Milk', 'Eggs']));
    expect(view.getByLabelText('Sort items: Manual')).toBeTruthy();
  });

  it('keeps an active sort applied to search results', async () => {
    const orderedItems: Item[] = [
      { ...ITEMS[0], name: 'Old', created_at: '2020-01-01 00:00:00' },
      { ...ITEMS[1], name: 'New', created_at: '2026-01-01 00:00:00' },
    ];
    setItemsByListId(new Map([[1, orderedItems]]));
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Old');

    await user.press(view.getByLabelText('Sort items: Manual'));
    await user.press(await view.findByLabelText('Created Descending'));
    await user.press(await view.findByLabelText('Select'));
    await waitFor(() => expect(view.getByLabelText('Sort items: Created Descending')).toBeTruthy());

    const opts = lastHeaderRight() as { headerRight?: () => ReactElement } | undefined;
    const headerTree = await render(opts!.headerRight!());
    fireEvent.press(headerTree.getByLabelText('Search'));
    const searchInput = await view.findByPlaceholderText('Search items...', {}, { timeout: 2000 });
    await act(async () => {
      searchInput.props.onChangeText('New');
    });
    await waitFor(() => expect(view.getAllByText(/^(Old|New)$/).map(n => n.props.children as string)).toEqual(['New']));
    expect(view.queryByLabelText(/Sort items/)).toBeNull();
  });

  it('shows amount, quantity and line total rows for a numeric list', async () => {
    setLists([{ ...LIST, kind: 'numeric' }]);
    setItemsByListId(
      new Map([[1, [
        { ...ITEMS[0], amount_minor: 250, quantity: 2, checked: 1 },
        { ...ITEMS[1], amount_minor: 100, quantity: 1, checked: 0 },
      ]]]),
    );
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    // Line totals: 2.50 × 2 = 5.00 and 1.00 × 1 = 1.00
    expect(view.getByLabelText('Total: 5.00')).toBeTruthy();
    expect(view.getByLabelText('Total: 1.00')).toBeTruthy();
    // Header value bar carries the sums: done = 5.00, total = 6.00
    expect(view.getByText('5.00 / 6.00')).toBeTruthy();
    expect(view.getByText('83.33 %')).toBeTruthy();
  });

  it('uses per-list currency and format overrides on every numeric surface', async () => {
    setLists([{ ...LIST, kind: 'numeric', currency: 'currency_euro', amount_format: 'comma' }]);
    setItemsByListId(
      new Map([[1, [
        { ...ITEMS[0], amount_minor: 250, quantity: 2, checked: 1 },
        { ...ITEMS[1], amount_minor: 100, quantity: 1, checked: 0 },
      ]]]),
    );
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    expect(view.getByText('2,50 € × 2')).toBeTruthy();
    expect(view.getByLabelText('Total: 5,00 €')).toBeTruthy();
    expect(view.getByText('5,00 € / 6,00 €')).toBeTruthy();
    expect(view.getByText('50,00 %')).toBeTruthy();
    expect(view.getByText('83,33 %')).toBeTruthy();
    expect(view.getByLabelText('Total: 0,00 €')).toBeTruthy();
  });

  it('shows the value progress bar for a numeric list with checked value', async () => {
    setLists([{ ...LIST, kind: 'numeric' }]);
    setItemsByListId(
      new Map([[1, [
        { ...ITEMS[0], amount_minor: 250, quantity: 2, checked: 1 },
        { ...ITEMS[1], amount_minor: 100, quantity: 1, checked: 0 },
      ]]]),
    );
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    // done 5.00 / total 6.00 → 83.33 %
    expect(view.getByText('5.00 / 6.00')).toBeTruthy();
    expect(view.getByText('83.33 %')).toBeTruthy();
    expect(view.getByLabelText('Value progress: 5.00 / 6.00, 83.33 %')).toBeTruthy();
  });

  it('keeps the value bar visible on a numeric list with no checked value (0.00 state)', async () => {
    setLists([{ ...LIST, kind: 'numeric' }]);
    setItemsByListId(
      new Map([[1, [
        { ...ITEMS[0], amount_minor: 250, quantity: 2, checked: 0 },
        { ...ITEMS[1], amount_minor: 100, quantity: 1, checked: 0 },
      ]]]),
    );
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    // nothing checked → done value 0.00, total 6.00: bar still shows
    expect(view.getByText('0.00 / 6.00')).toBeTruthy();
    expect(view.getByTestId('value-bar-slot')).toBeTruthy();
  });

  it('does not show the value bar or amount rows for a standard list', async () => {
    setLists([{ ...LIST, kind: 'standard' }]);
    setItemsByListId(new Map([[1, [{ ...ITEMS[0], amount_minor: 250, quantity: 2 }]]]));
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    expect(view.queryByTestId('value-bar-slot')).toBeNull();
    expect(view.queryByText('5.00 / 6.00')).toBeNull();
  });

  it('creates a numeric item with amount and quantity from the add bar', async () => {
    setLists([{ ...LIST, kind: 'numeric' }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.type(view.getByLabelText('Add an item...'), 'Tea');
    await user.type(view.getByLabelText('Amount'), '1.50');
    await user.press(view.getByLabelText('Quantity +'));
    await user.press(view.getByLabelText('Add'));

    await waitFor(() =>
      expect(itemRepositoryMock.create).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Tea', amount_minor: 150, quantity: 2 }),
      ));
  });

  it('shows a lock action for a list with items', async () => {
    const view = await renderWithHeader();
    expect(await view.findByLabelText('Lock list')).toBeTruthy();
  });

  it('shows a lock action for a list with no items', async () => {
    setItemsByListId(new Map());
    const view = await render(<ListDetailScreen />);
    expect(await view.findByLabelText('Lock list')).toBeTruthy();
  });

  it('locks a list with the entered passphrase, closes the modal and refreshes', async () => {
    vaultRepositoryMock.readPlainItems.mockResolvedValueOnce([{ ...ITEMS[0], id: 10, list_id: 1 }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');
    getAppStub().refresh.mockClear();

    await user.press(view.getByLabelText('Lock list'));
    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.type(view.getByLabelText('Confirm passphrase'), 'secret123');
    await user.press(view.getByLabelText('I understand this passphrase cannot be recovered'));
    await user.press(view.getByLabelText('Lock'));

    await waitFor(() => expect(vaultRepositoryMock.lock).toHaveBeenCalledWith(
      1,
      'secret123',
      [expect.objectContaining({ id: 10 })],
    ));
    expect(vaultRepositoryMock.readPlainItems).toHaveBeenCalledWith(1);
    await waitFor(() => expect(getAppStub().refresh).toHaveBeenCalled());
  });

  it('logs an unexpected lock failure and keeps the lock modal open', async () => {
    vaultRepositoryMock.lock.mockRejectedValueOnce(new Error('boom'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Lock list'));
    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.type(view.getByLabelText('Confirm passphrase'), 'secret123');
    await user.press(view.getByLabelText('I understand this passphrase cannot be recovered'));
    await user.press(view.getByLabelText('Lock'));

    expect(await view.findByText('Something went wrong. Please try again.')).toBeTruthy();
    expect(errorSpy.mock.calls.map(call => String(call[0])).some(line => line.includes('lock list'))).toBe(true);
    expect(view.getByLabelText('Confirm passphrase')).toBeTruthy();
    errorSpy.mockRestore();
  });

  it('explains that locked lists need a development build when the vault is unavailable', async () => {
    vaultAvailability.available = false;
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await user.press(await view.findByLabelText('Lock list'));
    expect(await view.findByText('Not available here')).toBeTruthy();
    expect(view.getByText(/development build/)).toBeTruthy();
    expect(view.queryByLabelText('Passphrase')).toBeNull();
  });

  it('shows the unsupported message instead of the lock screen when the vault is unavailable', async () => {
    vaultAvailability.available = false;
    setLockedListIds([1]);
    setItemsByListId(new Map());
    const view = await render(<ListDetailScreen />);
    expect(await view.findByText('Not available here')).toBeTruthy();
    expect(view.queryByLabelText('Passphrase')).toBeNull();
  });

  it('shows Change passphrase for a locked list with no items', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    vaultRepositoryMock.unlock.mockResolvedValueOnce([]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');
    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.press(view.getByLabelText('Unlock'));

    expect(await view.findByLabelText('Change passphrase')).toBeTruthy();
  });

  it('renders the lock screen instead of items for a locked list', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    const view = await render(<ListDetailScreen />);
    expect(await view.findByText('Locked list')).toBeTruthy();
    expect(view.queryByText('Milk')).toBeNull();
    expect(view.getByLabelText('Passphrase')).toBeTruthy();
  });

  it('rejects a wrong passphrase on the lock screen', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    const { VaultCryptoError, VAULT_ERROR } = await import('../../src/utils/vaultCrypto');
    vaultRepositoryMock.unlock.mockRejectedValueOnce(new VaultCryptoError(VAULT_ERROR.wrongPassphrase));
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');

    await user.type(view.getByLabelText('Passphrase'), 'nope123');
    await user.press(view.getByLabelText('Unlock'));

    expect(await view.findByText('Wrong passphrase')).toBeTruthy();
    expect(vaultRepositoryMock.unlock).toHaveBeenCalledWith(1, 'nope123');
  });

  it('shows the wrong-passphrase message when removing the lock with a bad passphrase', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    const { VaultCryptoError, VAULT_ERROR } = await import('../../src/utils/vaultCrypto');
    vaultRepositoryMock.removeLock.mockRejectedValueOnce(new VaultCryptoError(VAULT_ERROR.wrongPassphrase));
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');

    await user.type(view.getByLabelText('Passphrase'), 'nope123');
    await user.press(view.getByLabelText('Remove lock'));
    const removeButtons = view.getAllByLabelText('Remove lock');
    await user.press(removeButtons[removeButtons.length - 1]);

    expect(await view.findByText('Wrong passphrase')).toBeTruthy();
    expect(vaultRepositoryMock.removeLock).toHaveBeenCalledWith(1, 'nope123');
  });

  it('unlocks an encrypted list into an in-memory session', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    vaultRepositoryMock.unlock.mockResolvedValueOnce([
      { ...ITEMS[0], id: 10, list_id: 1 },
    ]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');

    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.press(view.getByLabelText('Unlock'));

    expect(await view.findByText('Milk')).toBeTruthy();
    expect(vaultRepositoryMock.unlock).toHaveBeenCalledWith(1, 'secret123');
  });

  it('hides the photo affordance in the add bar of an unlocked locked list', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    vaultRepositoryMock.unlock.mockResolvedValueOnce([{ ...ITEMS[0], id: 10, list_id: 1 }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');

    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.press(view.getByLabelText('Unlock'));
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Toggle details'));
    expect(view.getByLabelText('Note')).toBeTruthy();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('shows Change passphrase (not Lock list) for a locked list', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    vaultRepositoryMock.unlock.mockResolvedValueOnce([{ ...ITEMS[0], id: 10, list_id: 1 }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');
    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.press(view.getByLabelText('Unlock'));
    await view.findByText('Milk');

    expect(view.getByLabelText('Change passphrase')).toBeTruthy();
    expect(view.queryByLabelText('Lock list')).toBeNull();
  });

  it('shows the merge notice in the reserved header feedback slot', async () => {
    routeParams.value = { listId: 1, notice: 'merged' };
    const view = await render(<ListDetailScreen />);
    await view.findByText('Milk');

    expect(within(view.getByTestId('header-feedback')).getByText('Merged into Groceries')).toBeTruthy();
    expect(view.getAllByText('Merged into Groceries')).toHaveLength(1);
  });

  it('shows the passphrase notice in the reserved header feedback slot', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    vaultRepositoryMock.unlock.mockResolvedValueOnce([{ ...ITEMS[0], id: 10, list_id: 1 }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');
    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.press(view.getByLabelText('Unlock'));
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Change passphrase'));
    await user.type(view.getByLabelText('Current passphrase'), 'secret123');
    await user.type(view.getByLabelText('Passphrase'), 'newsecret');
    await user.type(view.getByLabelText('Confirm passphrase'), 'newsecret');
    await user.press(view.getByLabelText('I understand this passphrase cannot be recovered'));
    await user.press(view.getByLabelText('Change'));

    await waitFor(() => expect(vaultRepositoryMock.changePassphrase).toHaveBeenCalledWith(1, 'secret123', 'newsecret'));
    expect(await within(view.getByTestId('header-feedback')).findByText('Passphrase changed')).toBeTruthy();
    expect(view.getAllByText('Passphrase changed')).toHaveLength(1);
  });

  it('changes the passphrase through the vault session', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    vaultRepositoryMock.unlock.mockResolvedValueOnce([{ ...ITEMS[0], id: 10, list_id: 1 }]);
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');
    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.press(view.getByLabelText('Unlock'));
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Change passphrase'));
    await user.type(view.getByLabelText('Current passphrase'), 'secret123');
    await user.type(view.getByLabelText('Passphrase'), 'newsecret');
    await user.type(view.getByLabelText('Confirm passphrase'), 'newsecret');
    await user.press(view.getByLabelText('I understand this passphrase cannot be recovered'));
    await user.press(view.getByLabelText('Change'));

    await waitFor(() =>
      expect(vaultRepositoryMock.changePassphrase).toHaveBeenCalledWith(1, 'secret123', 'newsecret'));
  });

  it('shows a wrong current passphrase inline without logging it as an error', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    vaultRepositoryMock.unlock.mockResolvedValueOnce([{ ...ITEMS[0], id: 10, list_id: 1 }]);
    const { VaultCryptoError, VAULT_ERROR } = await import('../../src/utils/vaultCrypto');
    vaultRepositoryMock.changePassphrase.mockRejectedValueOnce(
      new VaultCryptoError(VAULT_ERROR.wrongPassphrase),
    );
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');
    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.press(view.getByLabelText('Unlock'));
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Change passphrase'));
    await user.type(view.getByLabelText('Current passphrase'), 'wrongpw');
    await user.type(view.getByLabelText('Passphrase'), 'newsecret');
    await user.type(view.getByLabelText('Confirm passphrase'), 'newsecret');
    await user.press(view.getByLabelText('I understand this passphrase cannot be recovered'));
    await user.press(view.getByLabelText('Change'));

    expect(await view.findByText('Current passphrase is incorrect')).toBeTruthy();
    expect(vaultRepositoryMock.changePassphrase).toHaveBeenCalledWith(1, 'wrongpw', 'newsecret');
    expect(errorSpy.mock.calls.map((call) => String(call[0])).some((line) => line.includes('change passphrase'))).toBe(false);
    errorSpy.mockRestore();
  });

  it('still logs an unexpected change-passphrase failure', async () => {
    setLockedListIds([1]);
    setItemsByListId(new Map());
    vaultRepositoryMock.unlock.mockResolvedValueOnce([{ ...ITEMS[0], id: 10, list_id: 1 }]);
    vaultRepositoryMock.changePassphrase.mockRejectedValueOnce(new Error('boom'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');
    await user.type(view.getByLabelText('Passphrase'), 'secret123');
    await user.press(view.getByLabelText('Unlock'));
    await view.findByText('Milk');

    await user.press(view.getByLabelText('Change passphrase'));
    await user.type(view.getByLabelText('Current passphrase'), 'secret123');
    await user.type(view.getByLabelText('Passphrase'), 'newsecret');
    await user.type(view.getByLabelText('Confirm passphrase'), 'newsecret');
    await user.press(view.getByLabelText('I understand this passphrase cannot be recovered'));
    await user.press(view.getByLabelText('Change'));

    expect(await view.findByText('Something went wrong. Please try again.')).toBeTruthy();
    expect(errorSpy.mock.calls.map((call) => String(call[0])).some((line) => line.includes('change passphrase'))).toBe(true);
    errorSpy.mockRestore();
  });

  it('hides copy-to-list while a list is locked', async () => {
    setLists([LIST, OTHER_LIST]);
    setLockedListIds([1]);
    setItemsByListId(new Map());
    const view = await render(<ListDetailScreen />);
    await view.findByText('Locked list');
    expect(view.queryByLabelText('Copy items to another list')).toBeNull();
  });
});

function lastHeaderRight() {
  const calls = nav.setOptions.mock.calls;
  for (let i = calls.length - 1; i >= 0; i--) {
    const opts = calls[i]?.[0];
    if (opts && 'headerRight' in opts) return opts;
  }
  return undefined;
}

async function renderHeader() {
  await render(<ListDetailScreen />);
  const opts = lastHeaderRight() as { headerRight?: () => ReactElement } | undefined;
  if (!opts?.headerRight) throw new Error('headerRight not registered');
  return render(opts.headerRight());
}

function ScreenWithHeader({ screen }: { screen: ReactNode }) {
  const [header, setHeader] = useState<(() => ReactNode) | null>(null);
  useEffect(() => {
    const opts = lastHeaderRight();
    setHeader(() => (opts && 'headerRight' in opts ? opts.headerRight : null));
  }, []);
  return (
    <View>
      {screen}
      {header ? header() : null}
    </View>
  );
}

async function renderWithHeader() {
  const view = await render(<ScreenWithHeader screen={<ListDetailScreen />} />);
  await view.findByText('Milk');
  return view;
}

function fireEventPress(view: Awaited<ReturnType<typeof render>>, label: string) {
  fireEvent.press(view.getByLabelText(label));
}
