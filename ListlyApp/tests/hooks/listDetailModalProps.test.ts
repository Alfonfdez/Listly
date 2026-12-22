import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildListDetailModalProps } from '../../src/hooks/listDetailModalProps';
import { resetStub } from '../helpers/configStub';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import type { CollectionWithCounts, Item, ListWithCounts } from '../../src/database/types';

const LIST = { id: 1 } as unknown as ListWithCounts;
const OTHER_LIST = { id: 2 } as unknown as ListWithCounts;
const COLLECTION = { id: 3 } as unknown as CollectionWithCounts;
const ITEM = { id: 4, name: 'Milk' } as unknown as Item;

type Options = Parameters<typeof buildListDetailModalProps>[0];

function baseOptions() {
  const editing = {
    editing: ITEM as Item | null,
    setEditing: vi.fn(),
    editingExclusiveNames: new Set<string>(['Bread']),
    saveEdit: vi.fn(async () => {}),
    deleteItem: vi.fn(async () => true),
  };
  const select = {
    deleteConfirmVisible: false,
    selectedIds: new Set<number>(),
    closeDeleteConfirm: vi.fn(),
    confirmDelete: vi.fn(),
  };
  const batch = {
    clearCompletedVisible: false,
    closeClearCompleted: vi.fn(),
    clearCompleted: vi.fn(async () => {}),
  };
  const sort = {
    sortModalVisible: false,
    sortOptions: [] as { label: string; value: string }[],
    sortValue: 'manual',
    selectSort: vi.fn(),
    closeSortModal: vi.fn(),
  };
  const clipboard = {
    copyPickerVisible: false,
    copyToList: vi.fn(),
    closeCopyPicker: vi.fn(),
    openCopyPicker: vi.fn(),
  };
  const merge = {
    mergePickerVisible: false,
    setMergeTarget: vi.fn(),
    closeMergePicker: vi.fn(),
    mergeTarget: null as ListWithCounts | null,
    mergeBusy: false,
    doMerge: vi.fn(async () => {}),
    openMergePicker: vi.fn(),
  };
  const actions = {
    movePickerVisible: false,
    setMovePickerVisible: vi.fn(),
    actionsMenuVisible: false,
    setActionsMenuVisible: vi.fn(),
    deleteListVisible: false,
    setDeleteListVisible: vi.fn(),
    lockModalVisible: false,
    setLockModalVisible: vi.fn(),
    vaultInfoVisible: false,
    setVaultInfoVisible: vi.fn(),
    moveListTo: vi.fn(async () => {}),
    duplicateList: vi.fn(),
    deleteList: vi.fn(async () => {}),
    openLock: vi.fn(),
  };
  const submitLock = vi.fn(async () => {});
  const options = {
    list: LIST,
    collections: [COLLECTION],
    unlockedLists: [OTHER_LIST],
    numeric: true,
    locked: false,
    hasPhotos: true,
    amountFormat: { currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.plain },
    done: 2,
    canMove: true,
    canCopyToList: true,
    canMerge: true,
    actions,
    merge,
    select,
    editing,
    sort,
    clipboard,
    batch,
    submitLock,
  } as unknown as Options;
  return { options, actions, merge, select, editing, sort, clipboard, batch, submitLock };
}

describe('buildListDetailModalProps', () => {
  beforeEach(() => {
    resetStub();
  });

  it('passes base fields and edit callbacks through', () => {
    const { options } = baseOptions();
    const result = buildListDetailModalProps(options);

    expect(result.list).toBe(LIST);
    expect(result.collections).toEqual([COLLECTION]);
    expect(result.unlockedLists).toEqual([OTHER_LIST]);
    expect(result.numeric).toBe(true);
    expect(result.locked).toBe(false);
    expect(result.hasPhotos).toBe(true);
    expect(result.edit.item).toBe(ITEM);
    expect(result.edit.names).toEqual(new Set(['Bread']));

    result.edit.onCancel();
    expect(options.editing.setEditing).toHaveBeenCalledWith(null);
    result.edit.onSave('Milk', 'note', ['photo'], 250, 2);
    expect(options.editing.saveEdit).toHaveBeenCalledWith('Milk', 'note', ['photo'], 250, 2);
    result.edit.onDelete();
    expect(options.editing.deleteItem).toHaveBeenCalledTimes(1);
  });

  it('maps selection, clear-completed and sort state', async () => {
    const { options } = baseOptions();
    options.select.deleteConfirmVisible = true;
    options.select.selectedIds = new Set([1, 2]);
    options.batch.clearCompletedVisible = true;
    options.sort.sortModalVisible = true;
    options.sort.sortOptions = [{ label: 'Manual', value: 'manual' }];
    options.sort.sortValue = 'manual';

    const result = buildListDetailModalProps(options);

    expect(result.selection).toMatchObject({ visible: true, count: 2 });
    result.selection.onCancel();
    result.selection.onConfirm();
    expect(options.select.closeDeleteConfirm).toHaveBeenCalledTimes(1);
    expect(options.select.confirmDelete).toHaveBeenCalledTimes(1);

    expect(result.clearCompleted).toMatchObject({ visible: true, done: 2 });
    result.clearCompleted.onCancel();
    result.clearCompleted.onConfirm();
    expect(options.batch.closeClearCompleted).toHaveBeenCalledTimes(1);
    expect(options.batch.clearCompleted).toHaveBeenCalledTimes(1);

    expect(result.sort).toMatchObject({
      visible: true,
      value: 'manual',
      options: [{ label: 'Manual', value: 'manual' }],
    });
    result.sort.onSelect('name-asc');
    result.sort.onClose();
    expect(options.sort.selectSort).toHaveBeenCalledWith('name-asc');
    expect(options.sort.closeSortModal).toHaveBeenCalledTimes(1);
  });

  it('wires copy, move and actions-menu props and flags', () => {
    const { options } = baseOptions();
    options.clipboard.copyPickerVisible = true;
    options.actions.movePickerVisible = true;
    options.actions.actionsMenuVisible = true;
    options.locked = true;

    const result = buildListDetailModalProps(options);

    expect(result.copyPicker.visible).toBe(true);
    result.copyPicker.onSelect(OTHER_LIST);
    result.copyPicker.onClose();
    expect(options.clipboard.copyToList).toHaveBeenCalledWith(OTHER_LIST);
    expect(options.clipboard.closeCopyPicker).toHaveBeenCalledTimes(1);

    expect(result.movePicker.visible).toBe(true);
    result.movePicker.onSelect(7);
    result.movePicker.onClose();
    expect(options.actions.moveListTo).toHaveBeenCalledWith(7);
    expect(options.actions.setMovePickerVisible).toHaveBeenCalledWith(false);

    expect(result.actionsMenu).toMatchObject({
      visible: true,
      canCopyToList: true,
      canMove: true,
      canMerge: true,
      canDuplicate: false,
    });
    result.actionsMenu.onCopyToList();
    result.actionsMenu.onMove();
    result.actionsMenu.onMerge();
    result.actionsMenu.onDuplicate();
    result.actionsMenu.onDelete();
    result.actionsMenu.onClose();
    expect(options.clipboard.openCopyPicker).toHaveBeenCalledTimes(1);
    expect(options.actions.setMovePickerVisible).toHaveBeenCalledWith(true);
    expect(options.merge.openMergePicker).toHaveBeenCalledTimes(1);
    expect(options.actions.duplicateList).toHaveBeenCalledTimes(1);
    expect(options.actions.setDeleteListVisible).toHaveBeenCalledWith(true);
    expect(options.actions.setActionsMenuVisible).toHaveBeenCalledWith(false);
  });

  it('maps merge picker and confirm, including a null target no-op', () => {
    const { options, merge } = baseOptions();
    options.merge.mergePickerVisible = true;
    options.merge.mergeBusy = true;
    options.merge.mergeTarget = OTHER_LIST;
    const result = buildListDetailModalProps(options);

    expect(result.mergePicker.visible).toBe(true);
    result.mergePicker.onSelect(OTHER_LIST);
    result.mergePicker.onClose();
    expect(merge.setMergeTarget).toHaveBeenCalledWith(OTHER_LIST);
    expect(merge.closeMergePicker).toHaveBeenCalledTimes(1);

    expect(result.mergeConfirm).toMatchObject({ target: OTHER_LIST, busy: true });
    result.mergeConfirm.onCancel();
    expect(merge.setMergeTarget).toHaveBeenCalledWith(null);
    result.mergeConfirm.onConfirm();
    expect(merge.doMerge).toHaveBeenCalledWith(OTHER_LIST);
    expect(merge.doMerge).toHaveBeenCalledTimes(1);

    merge.mergeTarget = null;
    const withNullTarget = buildListDetailModalProps(options);
    withNullTarget.mergeConfirm.onConfirm();
    expect(merge.doMerge).toHaveBeenCalledTimes(1);
  });

  it('maps delete, lock and info modal props', () => {
    const { options, submitLock } = baseOptions();
    options.actions.deleteListVisible = true;
    options.actions.lockModalVisible = true;
    options.actions.vaultInfoVisible = true;
    const result = buildListDetailModalProps(options);

    expect(result.deleteConfirm.visible).toBe(true);
    result.deleteConfirm.onCancel();
    result.deleteConfirm.onConfirm();
    expect(options.actions.setDeleteListVisible).toHaveBeenCalledWith(false);
    expect(options.actions.deleteList).toHaveBeenCalledTimes(1);

    expect(result.lock.visible).toBe(true);
    result.lock.onClose();
    result.lock.onConfirm('new-pass', 'old-pass');
    expect(options.actions.setLockModalVisible).toHaveBeenCalledWith(false);
    expect(submitLock).toHaveBeenCalledWith('new-pass', 'old-pass');

    expect(result.info.visible).toBe(true);
    result.info.onClose();
    expect(options.actions.setVaultInfoVisible).toHaveBeenCalledWith(false);
  });
});
