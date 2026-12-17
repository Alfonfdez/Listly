import { useLabels } from '../hooks/useLabels';
import type { AmountFormatOptions } from '../utils/numeric';
import type { ItemSortValue } from '../utils/itemSort';
import type { Option } from './settings/SelectorInline';
import ListDetailItemEditModal, {
  type EditState,
} from './ListDetailItemEditModal';
import ConfirmModal from './ConfirmModal';
import OptionPickerModal from './settings/OptionPickerModal';
import { ICONS } from '../constants/icons';

export type { EditState } from './ListDetailItemEditModal';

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
      <ListDetailItemEditModal
        numeric={numeric}
        locked={locked}
        amountFormat={amountFormat}
        edit={edit}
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
