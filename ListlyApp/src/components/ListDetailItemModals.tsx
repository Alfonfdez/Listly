import { useLabels } from '../hooks/useLabels';
import type { AmountFormatOptions } from '../utils/numeric';
import type { ItemSortValue } from '../utils/itemSort';
import type { Option } from './settings/SelectorInline';
import ListDetailItemEditModal, {
  type EditState,
} from './ListDetailItemEditModal';
import ListDetailItemConfirmModals, {
  type ConfirmState,
} from './ListDetailItemConfirmModals';
import OptionPickerModal from './settings/OptionPickerModal';
import { ICONS } from '../constants/icons';

export type { EditState } from './ListDetailItemEditModal';
export type { ConfirmState } from './ListDetailItemConfirmModals';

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

      <ListDetailItemConfirmModals
        selection={selection}
        clearCompleted={clearCompleted}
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
