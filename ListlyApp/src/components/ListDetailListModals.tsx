import { useLabels } from '../hooks/useLabels';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import type { ConfirmState } from './ListDetailItemModals';
import InfoModal from './InfoModal';
import ListDetailPickerModals, {
  type CopyPickerState,
  type MergePickerState,
  type MovePickerState,
} from './ListDetailPickerModals';
import ListActionsModal from './ListActionsModal';
import ConfirmModal from './ConfirmModal';
import LockListModal from './LockListModal';
import { ICONS } from '../constants/icons';

export type { CopyPickerState, MergePickerState, MovePickerState } from './ListDetailPickerModals';

export interface ActionsMenuState {
  visible: boolean;
  canCopyToList: boolean;
  canMove: boolean;
  canMerge: boolean;
  canDuplicate: boolean;
  onCopyToList: () => void;
  onMove: () => void;
  onMerge: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export interface MergeConfirmState {
  target: ListWithCounts | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export interface LockState {
  visible: boolean;
  onClose: () => void;
  onConfirm: (passphrase: string, currentPassphrase: string) => Promise<void>;
}

export interface ListDetailListModalsProps {
  list: ListWithCounts;
  collections: CollectionWithCounts[];
  /** Other unlocked lists offered by the copy/merge pickers. */
  unlockedLists: ListWithCounts[];
  locked: boolean;
  hasPhotos: boolean;
  copyPicker: CopyPickerState;
  movePicker: MovePickerState;
  actionsMenu: ActionsMenuState;
  mergePicker: MergePickerState;
  mergeConfirm: MergeConfirmState;
  deleteConfirm: ConfirmState;
  lock: LockState;
  info: { visible: boolean; onClose: () => void };
}

/** Pickers, actions menu, merge/delete confirmations and lock modals for list detail. */
export default function ListDetailListModals({
  list,
  collections,
  unlockedLists,
  locked,
  hasPhotos,
  copyPicker,
  movePicker,
  actionsMenu,
  mergePicker,
  mergeConfirm,
  deleteConfirm,
  lock,
  info,
}: ListDetailListModalsProps) {
  const labels = useLabels();

  return (
    <>
      <ListDetailPickerModals
        list={list}
        collections={collections}
        unlockedLists={unlockedLists}
        copyPicker={copyPicker}
        movePicker={movePicker}
        mergePicker={mergePicker}
      />

      <ListActionsModal
        visible={actionsMenu.visible}
        canCopyToList={actionsMenu.canCopyToList}
        canMove={actionsMenu.canMove}
        canMerge={actionsMenu.canMerge}
        canDuplicate={actionsMenu.canDuplicate}
        onCopyToList={actionsMenu.onCopyToList}
        onMove={actionsMenu.onMove}
        onMerge={actionsMenu.onMerge}
        onDuplicate={actionsMenu.onDuplicate}
        onDelete={actionsMenu.onDelete}
        onClose={actionsMenu.onClose}
      />

      <ConfirmModal
        visible={mergeConfirm.target !== null}
        title={labels.list_merge_confirm_title}
        icon={ICONS.merge}
        iconTone="warning"
        message={
          mergeConfirm.target
            ? labels.list_merge_confirm_message(
              list.total,
              mergeConfirm.target.name,
              list.name,
            )
            : undefined
        }
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.list_merge_confirm}
        onCancel={mergeConfirm.onCancel}
        onConfirm={mergeConfirm.onConfirm}
        destructive
        confirmDisabled={mergeConfirm.busy}
      />

      <ConfirmModal
        visible={deleteConfirm.visible}
        title={labels.list_delete_confirm}
        message={labels.list_delete_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.list_delete_label}
        onCancel={deleteConfirm.onCancel}
        onConfirm={deleteConfirm.onConfirm}
        destructive
      />

      <LockListModal
        visible={lock.visible}
        hasPhotos={hasPhotos}
        mode={locked ? 'change' : 'lock'}
        onCancel={lock.onClose}
        onConfirm={lock.onConfirm}
      />

      <InfoModal
        visible={info.visible}
        title={labels.vault_unsupported_title}
        message={labels.vault_unsupported_message}
        icon={ICONS.lock}
        closeLabel={labels.common_close}
        onClose={info.onClose}
      />
    </>
  );
}
