import type { AmountFormatOptions } from '../utils/numeric';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import ListDetailItemModals, {
  type ConfirmState,
  type EditState,
  type SortState,
} from './ListDetailItemModals';
import ListDetailListModals, {
  type ActionsMenuState,
  type CopyPickerState,
  type LockState,
  type MergeConfirmState,
  type MergePickerState,
  type MovePickerState,
} from './ListDetailListModals';

export interface ListDetailModalsProps {
  list: ListWithCounts;
  collections: CollectionWithCounts[];
  /** Other unlocked lists offered by the copy/merge pickers. */
  unlockedLists: ListWithCounts[];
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
  list,
  collections,
  unlockedLists,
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
}: ListDetailModalsProps) {
  return (
    <>
      <ListDetailItemModals
        numeric={numeric}
        locked={locked}
        amountFormat={amountFormat}
        edit={edit}
        selection={selection}
        clearCompleted={clearCompleted}
        sort={sort}
      />
      <ListDetailListModals
        list={list}
        collections={collections}
        unlockedLists={unlockedLists}
        locked={locked}
        hasPhotos={hasPhotos}
        copyPicker={copyPicker}
        movePicker={movePicker}
        actionsMenu={actionsMenu}
        mergePicker={mergePicker}
        mergeConfirm={mergeConfirm}
        deleteConfirm={deleteConfirm}
        lock={lock}
        info={info}
      />
    </>
  );
}
