import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ListDetailItemModals, {
  type ConfirmState,
  type EditState,
  type ListDetailItemModalsProps,
  type SortState,
} from '../../src/components/ListDetailItemModals';
import ListDetailListModals, {
  type ActionsMenuState,
  type CopyPickerState,
  type ListDetailListModalsProps,
  type LockState,
  type MergeConfirmState,
  type MergePickerState,
  type MovePickerState,
} from '../../src/components/ListDetailListModals';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import type { CollectionWithCounts, Item, ListWithCounts } from '../../src/database/types';

vi.mock('../../src/hooks/useItemPhotos', () => ({
  useItemPhotos: () => ({
    photos: [],
    setPhotos: vi.fn(),
    handleTakePhoto: vi.fn(),
    handlePickFromGallery: vi.fn(),
    handleRemovePhoto: vi.fn(),
    finalizePhotos: vi.fn(async () => {}),
    discardPhotos: vi.fn(async () => {}),
    syncBaseline: vi.fn(),
  }),
}));

const ITEM: Item = {
  id: 1,
  list_id: 1,
  name: 'Milk',
  checked: 0,
  note: 'whole',
  pictures: null,
  amount_minor: null,
  quantity: 1,
  position: 0,
  created_at: 'x',
  updated_at: 'x',
};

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

function itemProps(overrides: Partial<ListDetailItemModalsProps> = {}): ListDetailItemModalsProps {
  const edit: EditState = {
    item: null,
    names: new Set(),
    onCancel: vi.fn(),
    onSave: vi.fn(async () => {}),
    onDelete: vi.fn(async () => true),
  };
  const selection: ConfirmState & { count: number } = {
    visible: false,
    count: 0,
    onCancel: vi.fn(),
    onConfirm: vi.fn(),
  };
  const clearCompleted: ConfirmState & { done: number } = {
    visible: false,
    done: 0,
    onCancel: vi.fn(),
    onConfirm: vi.fn(),
  };
  const sort: SortState = {
    visible: false,
    options: [],
    value: 'manual',
    onSelect: vi.fn(),
    onClose: vi.fn(),
  };
  return {
    numeric: false,
    locked: false,
    amountFormat: { currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.plain },
    edit,
    selection,
    clearCompleted,
    sort,
    ...overrides,
  };
}

function listProps(overrides: Partial<ListDetailListModalsProps> = {}): ListDetailListModalsProps {
  const copyPicker: CopyPickerState = { visible: false, onSelect: vi.fn(), onClose: vi.fn() };
  const movePicker: MovePickerState = { visible: false, onSelect: vi.fn(), onClose: vi.fn() };
  const actionsMenu: ActionsMenuState = {
    visible: false,
    canCopyToList: false,
    canMove: false,
    canMerge: false,
    canDuplicate: false,
    onCopyToList: vi.fn(),
    onMove: vi.fn(),
    onMerge: vi.fn(),
    onDuplicate: vi.fn(),
    onDelete: vi.fn(),
    onClose: vi.fn(),
  };
  const mergePicker: MergePickerState = { visible: false, onSelect: vi.fn(), onClose: vi.fn() };
  const mergeConfirm: MergeConfirmState = {
    target: null,
    busy: false,
    onCancel: vi.fn(),
    onConfirm: vi.fn(),
  };
  const deleteConfirm: ConfirmState = { visible: false, onCancel: vi.fn(), onConfirm: vi.fn() };
  const lock: LockState = { visible: false, onClose: vi.fn(), onConfirm: vi.fn(async () => {}) };
  return {
    list: LIST,
    collections: [COLLECTION],
    unlockedLists: [LIST, OTHER_LIST],
    locked: false,
    hasPhotos: false,
    copyPicker,
    movePicker,
    actionsMenu,
    mergePicker,
    mergeConfirm,
    deleteConfirm,
    lock,
    info: { visible: false, onClose: vi.fn() },
    ...overrides,
  };
}

describe('ListDetailModals', () => {
  beforeEach(() => {
    resetStub();
  });

  it('opens the edit-item modal with item values and cancels', async () => {
    const user = userEvent.setup();
    const edit: EditState = {
      item: ITEM,
      names: new Set(),
      onCancel: vi.fn(),
      onSave: vi.fn(async () => {}),
      onDelete: vi.fn(async () => true),
    };
    const view = await render(<ListDetailItemModals {...itemProps({ edit })} />);

    expect(view.getByText(en.item_edit_title)).toBeTruthy();
    expect(view.getByLabelText(en.item_name_label).props.value).toBe('Milk');
    await user.press(view.getByLabelText(en.common_cancel));
    expect(edit.onCancel).toHaveBeenCalledTimes(1);
  });

  it('shows the selection-delete confirmation with callbacks', async () => {
    const user = userEvent.setup();
    const selection = { visible: true, count: 2, onCancel: vi.fn(), onConfirm: vi.fn() };
    const view = await render(<ListDetailItemModals {...itemProps({ selection })} />);

    expect(view.getByText(en.select_delete_items_confirm(2))).toBeTruthy();
    await user.press(view.getByLabelText(en.select_delete));
    await user.press(view.getByLabelText(en.common_cancel));
    expect(selection.onConfirm).toHaveBeenCalledTimes(1);
    expect(selection.onCancel).toHaveBeenCalledTimes(1);
  });

  it('shows the clear-completed confirmation with callbacks', async () => {
    const user = userEvent.setup();
    const clearCompleted = { visible: true, done: 3, onCancel: vi.fn(), onConfirm: vi.fn() };
    const view = await render(<ListDetailItemModals {...itemProps({ clearCompleted })} />);

    expect(view.getByText(en.item_clear_completed_confirm(3))).toBeTruthy();
    await user.press(view.getByLabelText(en.item_delete));
    await user.press(view.getByLabelText(en.common_cancel));
    expect(clearCompleted.onConfirm).toHaveBeenCalledTimes(1);
    expect(clearCompleted.onCancel).toHaveBeenCalledTimes(1);
  });

  it('shows sort options and forwards cancel then select callbacks', async () => {
    const user = userEvent.setup();
    const sort: SortState = {
      visible: true,
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'Name', value: 'name-asc' },
      ],
      value: 'manual',
      onSelect: vi.fn(),
      onClose: vi.fn(),
    };
    const view = await render(<ListDetailItemModals {...itemProps({ sort })} />);

    expect(view.getByText(en.item_sort)).toBeTruthy();
    expect(view.getByLabelText(en.common_select).props.accessibilityState?.disabled).toBe(true);
    await user.press(view.getByLabelText(en.common_cancel));
    expect(sort.onSelect).not.toHaveBeenCalled();
    expect(sort.onClose).toHaveBeenCalledTimes(1);

    await user.press(view.getByLabelText('Name'));
    expect(view.getByLabelText(en.common_select).props.accessibilityState?.disabled).toBe(false);
    await user.press(view.getByLabelText(en.common_select));
    expect(sort.onSelect).toHaveBeenCalledWith('name-asc');
    expect(sort.onClose).toHaveBeenCalledTimes(2);
  });

  it('renders the copy picker with exclusions and forwards selection', async () => {
    const user = userEvent.setup();
    const copyPicker = { visible: true, onSelect: vi.fn(), onClose: vi.fn() };
    const view = await render(<ListDetailListModals {...listProps({ copyPicker })} />);

    expect(view.getByText(en.list_copy_to)).toBeTruthy();
    expect(view.queryByLabelText(LIST.name)).toBeNull();
    await user.press(view.getByLabelText(OTHER_LIST.name));
    expect(copyPicker.onSelect).toHaveBeenCalledWith(OTHER_LIST);
    expect(copyPicker.onClose).toHaveBeenCalledTimes(1);
  });

  it('renders the move picker with collections and forwards selection', async () => {
    const user = userEvent.setup();
    const movePicker = { visible: true, onSelect: vi.fn(), onClose: vi.fn() };
    const view = await render(<ListDetailListModals {...listProps({ movePicker })} />);

    expect(view.getByText(en.list_collection_picker_title)).toBeTruthy();
    await user.press(view.getByLabelText(COLLECTION.name));
    expect(movePicker.onSelect).toHaveBeenCalledWith(COLLECTION.id);
    expect(movePicker.onClose).toHaveBeenCalledTimes(1);
  });

  it('renders the actions menu entries and forwards selection', async () => {
    const user = userEvent.setup();
    const actionsMenu: ActionsMenuState = {
      visible: true,
      canCopyToList: true,
      canMove: true,
      canMerge: true,
      canDuplicate: true,
      onCopyToList: vi.fn(),
      onMove: vi.fn(),
      onMerge: vi.fn(),
      onDuplicate: vi.fn(),
      onDelete: vi.fn(),
      onClose: vi.fn(),
    };
    const view = await render(<ListDetailListModals {...listProps({ actionsMenu })} />);

    expect(view.getByText(en.list_more_actions)).toBeTruthy();
    expect(view.getByLabelText(en.list_move_to_collection)).toBeTruthy();
    expect(view.getByLabelText(en.list_copy_to)).toBeTruthy();
    expect(view.getByLabelText(en.list_duplicate)).toBeTruthy();
    expect(view.getByLabelText(en.list_merge_into)).toBeTruthy();
    expect(view.getByLabelText(en.list_delete_label)).toBeTruthy();
    await user.press(view.getByLabelText(en.list_merge_into));
    expect(actionsMenu.onMerge).toHaveBeenCalledTimes(1);
    expect(actionsMenu.onClose).toHaveBeenCalledTimes(1);
  });

  it('renders the merge confirmation with message and callbacks', async () => {
    const user = userEvent.setup();
    const mergeConfirm = {
      target: OTHER_LIST,
      busy: false,
      onCancel: vi.fn(),
      onConfirm: vi.fn(),
    };
    const view = await render(<ListDetailListModals {...listProps({ mergeConfirm })} />);

    expect(view.getByText(en.list_merge_confirm_title)).toBeTruthy();
    expect(
      view.getByText(en.list_merge_confirm_message(LIST.total, OTHER_LIST.name, LIST.name)),
    ).toBeTruthy();
    await user.press(view.getByLabelText(en.common_cancel));
    await user.press(view.getByLabelText(en.list_merge_confirm));
    expect(mergeConfirm.onCancel).toHaveBeenCalledTimes(1);
    expect(mergeConfirm.onConfirm).toHaveBeenCalledTimes(1);
  });

  it('renders the delete-list confirmation with callbacks', async () => {
    const user = userEvent.setup();
    const deleteConfirm = { visible: true, onCancel: vi.fn(), onConfirm: vi.fn() };
    const view = await render(<ListDetailListModals {...listProps({ deleteConfirm })} />);

    expect(view.getByText(en.list_delete_confirm)).toBeTruthy();
    await user.press(view.getByLabelText(en.list_delete_label));
    await user.press(view.getByLabelText(en.common_cancel));
    expect(deleteConfirm.onConfirm).toHaveBeenCalledTimes(1);
    expect(deleteConfirm.onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders the lock modal and forwards close', async () => {
    const user = userEvent.setup();
    const lock: LockState = { visible: true, onClose: vi.fn(), onConfirm: vi.fn(async () => {}) };
    const view = await render(<ListDetailListModals {...listProps({ lock })} />);

    expect(view.getByText(en.list_lock_title)).toBeTruthy();
    await user.press(view.getByLabelText(en.common_cancel));
    expect(lock.onClose).toHaveBeenCalledTimes(1);
  });

  it('renders the unsupported-vault info modal and forwards close', async () => {
    const user = userEvent.setup();
    const info = { visible: true, onClose: vi.fn() };
    const view = await render(<ListDetailListModals {...listProps({ info })} />);

    expect(view.getByText(en.vault_unsupported_title)).toBeTruthy();
    expect(view.getByText(en.vault_unsupported_message)).toBeTruthy();
    await user.press(view.getByLabelText(en.common_close));
    expect(info.onClose).toHaveBeenCalledTimes(1);
  });
});
