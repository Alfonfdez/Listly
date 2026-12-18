import { useLabels } from '../hooks/useLabels';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import type { ConfirmState } from './ListDetailItemModals';
import InfoModal from './InfoModal';
import ListDetailPickerModals, {
  type CopyPickerState,
  type MergePickerState,
  type MovePickerState,
} from './ListDetailPickerModals';
import ListDetailListConfirmModals, {
  type MergeConfirmState,
} from './ListDetailListConfirmModals';
import ListActionsModal from './ListActionsModal';
import LockListModal from './LockListModal';
import { ICONS } from '../constants/icons';

export type { CopyPickerState, MergePickerState, MovePickerState } from './ListDetailPickerModals';
export type { MergeConfirmState } from './ListDetailListConfirmModals';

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

      <ListDetailListConfirmModals
        list={list}
        mergeConfirm={mergeConfirm}
        deleteConfirm={deleteConfirm}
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
