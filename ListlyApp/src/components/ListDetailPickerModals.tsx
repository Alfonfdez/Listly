import { useLabels } from '../hooks/useLabels';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { MODAL_TONES } from '../constants/types';
import { ICONS } from '../constants/icons';
import ListPickerModal from './ListPickerModal';
import CollectionPickerModal from './CollectionPickerModal';

export interface CopyPickerState {
  visible: boolean;
  onSelect: (list: ListWithCounts) => void;
  onClose: () => void;
}

export interface MovePickerState {
  visible: boolean;
  onSelect: (collectionId: number | null) => void;
  onClose: () => void;
}

export interface MergePickerState {
  visible: boolean;
  onSelect: (list: ListWithCounts) => void;
  onClose: () => void;
}

interface Props {
  list: ListWithCounts;
  collections: CollectionWithCounts[];
  unlockedLists: ListWithCounts[];
  copyPicker: CopyPickerState;
  movePicker: MovePickerState;
  mergePicker: MergePickerState;
}

/** Copy-to-list, move-to-collection and merge-target pickers for list detail. */
export default function ListDetailPickerModals({
  list,
  collections,
  unlockedLists,
  copyPicker,
  movePicker,
  mergePicker,
}: Props) {
  const labels = useLabels();

  return (
    <>
      <ListPickerModal
        visible={copyPicker.visible}
        title={labels.list_copy_to}
        icon={ICONS.copyToList}
        options={unlockedLists}
        excludeListId={list.id}
        cancelLabel={labels.common_cancel}
        onSelect={copyPicker.onSelect}
        onClose={copyPicker.onClose}
      />

      <CollectionPickerModal
        visible={movePicker.visible}
        title={labels.list_collection_picker_title}
        options={collections}
        selectedId={list.collection_id}
        standaloneLabel={labels.list_collection_none}
        cancelLabel={labels.common_cancel}
        onSelect={movePicker.onSelect}
        onClose={movePicker.onClose}
      />

      <ListPickerModal
        visible={mergePicker.visible}
        title={labels.list_merge_into}
        icon={ICONS.merge}
        iconTone={MODAL_TONES.warning}
        options={unlockedLists}
        excludeListId={list.id}
        cancelLabel={labels.common_cancel}
        emptyLabel={labels.list_merge_empty}
        onSelect={mergePicker.onSelect}
        onClose={mergePicker.onClose}
      />
    </>
  );
}
