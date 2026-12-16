import { useLabels } from '../hooks/useLabels';
import { parseItemPhotos } from '../utils/itemPhotos';
import type { AmountFormatOptions } from '../utils/numeric';
import type { Item } from '../database/types';
import type { ItemSortValue } from '../utils/itemSort';
import type { Option } from './settings/SelectorInline';
import ItemFormModal from './ItemFormModal';
import ConfirmModal from './ConfirmModal';
import OptionPickerModal from './settings/OptionPickerModal';
import { ICONS } from '../constants/icons';

export interface EditState {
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

export interface ConfirmState {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export interface SortState {
  visible: boolean;
  options: Option<ItemSortValue>[];
  value: ItemSortValue;
  onSelect: (value: ItemSortValue) => void;
  onClose: () => void;
}

export interface ListDetailItemModalsProps {
  numeric: boolean;
  locked: boolean;
  amountFormat: Required<AmountFormatOptions>;
  edit: EditState;
  selection: ConfirmState & { count: number };
  clearCompleted: ConfirmState & { done: number };
  sort: SortState;
}

/** Item edit, confirmation and sort modals for the list detail screen. */
export default function ListDetailItemModals({
  numeric,
  locked,
  amountFormat,
  edit,
  selection,
  clearCompleted,
  sort,
}: ListDetailItemModalsProps) {
  const labels = useLabels();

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
    </>
  );
}
