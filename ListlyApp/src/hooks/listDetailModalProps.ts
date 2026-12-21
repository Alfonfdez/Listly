import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import type { AmountFormatOptions } from '../utils/numeric';
import type { ListDetailModalsProps } from '../components/ListDetailModals';
import type { useListDetailActions } from './useListDetailActions';
import type { useMergeFlow } from './useMergeFlow';
import type { useSelectMode } from './useSelectMode';
import type { useItemEditing } from './useItemEditing';
import type { useItemSort } from './useItemSort';
import type { useClipboardCopy } from './useClipboardCopy';
import type { useBatchItemActions } from './useBatchItemActions';

interface Options {
  list: ListWithCounts;
  collections: CollectionWithCounts[];
  unlockedLists: ListWithCounts[];
  numeric: boolean;
  locked: boolean;
  hasPhotos: boolean;
  amountFormat: Required<AmountFormatOptions>;
  done: number;
  canMove: boolean;
  canCopyToList: boolean;
  canMerge: boolean;
  actions: ReturnType<typeof useListDetailActions>;
  merge: ReturnType<typeof useMergeFlow>;
  select: ReturnType<typeof useSelectMode>;
  editing: ReturnType<typeof useItemEditing>;
  sort: ReturnType<typeof useItemSort>;
  clipboard: ReturnType<typeof useClipboardCopy>;
  batch: ReturnType<typeof useBatchItemActions>;
  submitLock: (passphrase: string, currentPassphrase: string) => Promise<void>;
}

/** Builds the modal prop groups for the list detail screen from its hooks. */
export function buildListDetailModalProps({
  list,
  collections,
  unlockedLists,
  numeric,
  locked,
  hasPhotos,
  amountFormat,
  done,
  canMove,
  canCopyToList,
  canMerge,
  actions,
  merge,
  select,
  editing,
  sort,
  clipboard,
  batch,
  submitLock,
}: Options): ListDetailModalsProps {
  return {
    list,
    collections,
    unlockedLists,
    numeric,
    locked,
    hasPhotos,
    amountFormat,
    edit: {
      item: editing.editing,
      names: editing.editingExclusiveNames,
      onCancel: () => editing.setEditing(null),
      onSave: (name, note, photos, amountMinor, quantity) =>
        editing.saveEdit(name, note, photos, amountMinor, quantity),
      onDelete: () => void editing.deleteItem(),
    },
    selection: {
      visible: select.deleteConfirmVisible,
      count: select.selectedIds.size,
      onCancel: select.closeDeleteConfirm,
      onConfirm: select.confirmDelete,
    },
    clearCompleted: {
      visible: batch.clearCompletedVisible,
      done,
      onCancel: batch.closeClearCompleted,
      onConfirm: () => void batch.clearCompleted(),
    },
    sort: {
      visible: sort.sortModalVisible,
      options: sort.sortOptions,
      value: sort.sortValue,
      onSelect: sort.selectSort,
      onClose: sort.closeSortModal,
    },
    copyPicker: {
      visible: clipboard.copyPickerVisible,
      onSelect: clipboard.copyToList,
      onClose: clipboard.closeCopyPicker,
    },
    movePicker: {
      visible: actions.movePickerVisible,
      onSelect: collectionId => void actions.moveListTo(collectionId),
      onClose: () => actions.setMovePickerVisible(false),
    },
    actionsMenu: {
      visible: actions.actionsMenuVisible,
      canCopyToList,
      canMove,
      canMerge,
      canDuplicate: !locked,
      onCopyToList: clipboard.openCopyPicker,
      onMove: () => actions.setMovePickerVisible(true),
      onMerge: merge.openMergePicker,
      onDuplicate: actions.duplicateList,
      onDelete: () => actions.setDeleteListVisible(true),
      onClose: () => actions.setActionsMenuVisible(false),
    },
    mergePicker: {
      visible: merge.mergePickerVisible,
      onSelect: merge.setMergeTarget,
      onClose: merge.closeMergePicker,
    },
    mergeConfirm: {
      target: merge.mergeTarget,
      busy: merge.mergeBusy,
      onCancel: () => merge.setMergeTarget(null),
      onConfirm: () => {
        if (merge.mergeTarget) void merge.doMerge(merge.mergeTarget);
      },
    },
    deleteConfirm: {
      visible: actions.deleteListVisible,
      busy: actions.deleteListBusy,
      onCancel: () => actions.setDeleteListVisible(false),
      onConfirm: () => void actions.deleteList(),
    },
    lock: {
      visible: actions.lockModalVisible,
      onClose: () => actions.setLockModalVisible(false),
      onConfirm: submitLock,
    },
    info: {
      visible: actions.vaultInfoVisible,
      onClose: () => actions.setVaultInfoVisible(false),
    },
  };
}
