import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLabels } from '../hooks/useLabels';
import { vaultRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { isWrongPassphrase } from '../utils/vaultCrypto';
import { parseItemPhotos } from '../utils/itemPhotos';
import { otherUnlockedLists } from '../utils/listFilters';
import type { AmountFormatOptions } from '../utils/numeric';
import type { Item, ListWithCounts } from '../database/types';
import type { ItemSortValue } from '../utils/itemSort';
import type { Option } from './settings/SelectorInline';
import type { useVaultSession } from '../hooks/useVaultSession';
import InfoModal from './InfoModal';
import ItemFormModal from './ItemFormModal';
import ConfirmModal from './ConfirmModal';
import ListPickerModal from './ListPickerModal';
import CollectionPickerModal from './CollectionPickerModal';
import ListActionsModal from './ListActionsModal';
import LockListModal from './LockListModal';
import OptionPickerModal from './settings/OptionPickerModal';
import { ICONS } from '../constants/icons';

interface EditState {
  /** The item being edited; the modal is visible while it is non-null. */
  item: Item | null;
  names: ReadonlySet<string>;
  onCancel: () => void;
  onSave: (
    name: string,
    note: string | null,
    photos: string[],
    amountMinor: number | null,
    quantity: number,
  ) => Promise<void>;
  onDelete: () => void;
}

interface ConfirmState {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

interface SortState {
  visible: boolean;
  options: Option<ItemSortValue>[];
  value: ItemSortValue;
  onSelect: (value: ItemSortValue) => void;
  onClose: () => void;
}

interface CopyPickerState {
  visible: boolean;
  onSelect: (list: ListWithCounts) => void;
  onClose: () => void;
}

interface MovePickerState {
  visible: boolean;
  onSelect: (collectionId: number | null) => void;
  onClose: () => void;
}

interface ActionsMenuState {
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

interface MergePickerState {
  visible: boolean;
  onSelect: (list: ListWithCounts) => void;
  onClose: () => void;
}

interface MergeConfirmState {
  target: ListWithCounts | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

interface LockState {
  visible: boolean;
  onClose: () => void;
  /** Called after a passphrase change so the screen can show its notice. */
  onChanged: () => void;
  session: ReturnType<typeof useVaultSession>;
}

interface Props {
  listId: number;
  numeric: boolean;
  locked: boolean;
  hasPhotos: boolean;
  amountFormat: Required<AmountFormatOptions>;
  edit: EditState;
  selection: ConfirmState & { count: number };
  clearCompleted: ConfirmState & { done: number };
  sort: SortState;
  copyPicker: CopyPickerState;
  movePicker: MovePickerState;
  actionsMenu: ActionsMenuState;
  mergePicker: MergePickerState;
  mergeConfirm: MergeConfirmState;
  deleteConfirm: ConfirmState;
  lock: LockState;
  info: { visible: boolean; onClose: () => void };
}

/** Edit / confirmation / picker / lock modals used by the list detail screen. */
export default function ListDetailModals({
  listId,
  numeric,
  locked,
  hasPhotos,
  amountFormat,
  edit,
  selection,
  clearCompleted,
  sort,
  copyPicker,
  movePicker,
  actionsMenu,
  mergePicker,
  mergeConfirm,
  deleteConfirm,
  lock,
  info,
}: Props) {
  const { lists, collections, refresh, lockedListIds } = useApp();
  const labels = useLabels();
  const list = lists.find(candidate => candidate.id === listId);
  const selectedCollectionId = list?.collection_id ?? null;
  // A locked list must never be the target of a copy or a merge: its items
  // may only exist encrypted (spec 027 §5).
  const unlockedLists = useMemo(
    () => otherUnlockedLists(lists, listId, lockedListIds),
    [lists, listId, lockedListIds],
  );

  return (
    <>
      <ItemFormModal
        visible={edit.item !== null}
        title={labels.item_edit_title}
        initialName={edit.item?.name ?? ''}
        initialNote={edit.item?.note ?? ''}
        initialPhotos={parseItemPhotos(edit.item?.pictures ?? null)}
        existingNames={edit.names}
        allowDelete
        numeric={numeric}
        photosAllowed={!locked}
        amountFormat={amountFormat}
        initialAmountMinor={edit.item?.amount_minor ?? null}
        initialQuantity={edit.item?.quantity ?? 0}
        createdAt={edit.item?.created_at}
        updatedAt={edit.item?.updated_at}
        onCancel={edit.onCancel}
        onSave={edit.onSave}
        onDelete={edit.onDelete}
      />

      <ConfirmModal
        visible={selection.visible}
        title={labels.select_delete_items_confirm(selection.count)}
        message={labels.select_delete_items_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={selection.onCancel}
        onConfirm={selection.onConfirm}
        destructive
      />

      <ConfirmModal
        visible={clearCompleted.visible}
        title={labels.item_clear_completed_confirm(clearCompleted.done)}
        message={labels.item_clear_completed_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.item_delete}
        onCancel={clearCompleted.onCancel}
        onConfirm={clearCompleted.onConfirm}
        destructive
      />

      <OptionPickerModal
        visible={sort.visible}
        title={labels.item_sort}
        icon={ICONS.sort}
        options={sort.options}
        selected={sort.value}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.common_select}
        onSelect={sort.onSelect}
        onClose={sort.onClose}
      />

      <ListPickerModal
        visible={copyPicker.visible}
        title={labels.list_copy_to}
        icon={ICONS.copyToList}
        options={unlockedLists}
        excludeListId={listId}
        cancelLabel={labels.common_cancel}
        onSelect={copyPicker.onSelect}
        onClose={copyPicker.onClose}
      />

      <CollectionPickerModal
        visible={movePicker.visible}
        title={labels.list_collection_picker_title}
        options={collections}
        selectedId={selectedCollectionId}
        standaloneLabel={labels.list_collection_none}
        cancelLabel={labels.common_cancel}
        onSelect={movePicker.onSelect}
        onClose={movePicker.onClose}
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

      <ListPickerModal
        visible={mergePicker.visible}
        title={labels.list_merge_into}
        icon={ICONS.merge}
        iconTone="warning"
        options={unlockedLists}
        excludeListId={listId}
        cancelLabel={labels.common_cancel}
        emptyLabel={labels.list_merge_empty}
        onSelect={mergePicker.onSelect}
        onClose={mergePicker.onClose}
      />

      <ConfirmModal
        visible={mergeConfirm.target !== null}
        title={labels.list_merge_confirm_title}
        icon={ICONS.merge}
        iconTone="warning"
        message={
          mergeConfirm.target
            ? labels.list_merge_confirm_message(
              list?.total ?? 0,
              mergeConfirm.target.name,
              list?.name ?? '',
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
        onConfirm={async (passphrase, currentPassphrase) => {
          try {
            if (locked) {
              await lock.session.changePassphrase(currentPassphrase, passphrase);
              lock.onClose();
              lock.onChanged();
              return;
            }
            await vaultRepo.lock(listId, passphrase, await vaultRepo.readPlainItems(listId));
            lock.onClose();
            await refresh();
          } catch (error) {
            if (!isWrongPassphrase(error)) {
              logError(locked ? ERROR_SCOPE.changePassphrase : ERROR_SCOPE.lockList, error);
            }
            throw error;
          }
        }}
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
