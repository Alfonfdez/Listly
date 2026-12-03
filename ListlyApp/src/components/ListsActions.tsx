import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useLabels } from '../hooks/useLabels';
import { LIST_VIEW_MODES, ROUTES, type ListViewMode, type NavigationProp } from '../constants/types';
import { ICONS } from '../constants/icons';
import Fab from './Fab';
import SelectionActionBar from './SelectionActionBar';
import AddChooserModal from './AddChooserModal';
import ConfirmModal from './ConfirmModal';

interface Props {
  mode: ListViewMode;
  collectionId?: number;
  selectMode: boolean;
  selectedCount: number;
  allSelectedPinned: boolean;
  onPinPress: () => void;
  onOpenDeleteConfirm: () => void;
  onExitSelectMode: () => void;
  deleteConfirmVisible: boolean;
  onCancelDeleteConfirm: () => void;
  onConfirmDelete: () => void;
}

/**
 * Floating add button (or the selection bar) plus the dialogs it opens: the
 * add-type chooser on Home and the delete confirmation for a selection.
 */
export default function ListsActions({
  mode,
  collectionId,
  selectMode,
  selectedCount,
  allSelectedPinned,
  onPinPress,
  onOpenDeleteConfirm,
  onExitSelectMode,
  deleteConfirmVisible,
  onCancelDeleteConfirm,
  onConfirmDelete,
}: Props) {
  const navigation = useNavigation<NavigationProp<'Home'>>();
  const labels = useLabels();
  const [chooserVisible, setChooserVisible] = useState(false);

  const inHome = mode === LIST_VIEW_MODES.home;
  const inCollections = mode === LIST_VIEW_MODES.collections;
  const inCollectionDetail = mode === LIST_VIEW_MODES.collection;

  return (
    <>
      {!selectMode ? (
        <Fab
          onPress={() => {
            if (inHome) {
              setChooserVisible(true);
            } else if (inCollectionDetail) {
              navigation.navigate(ROUTES.CreateList, { collectionId });
            } else if (inCollections) {
              navigation.navigate(ROUTES.CreateCollection);
            } else {
              navigation.navigate(ROUTES.CreateList);
            }
          }}
          accessibilityLabel={inCollections ? labels.home_add_collection_fab : labels.home_add}
        />
      ) : (
        <SelectionActionBar
          selectedCount={selectedCount}
          countLabel={labels.select_selected(selectedCount)}
          deleteLabel={labels.select_delete}
          cancelLabel={labels.common_cancel}
          onDelete={onOpenDeleteConfirm}
          onCancel={onExitSelectMode}
          deleteAccessibilityLabel={labels.select_delete}
          cancelAccessibilityLabel={labels.select_exit_mode}
          onPin={onPinPress}
          pinLabel={allSelectedPinned ? labels.select_unpin : labels.select_pin}
          pinIcon={allSelectedPinned ? ICONS.starOutline : ICONS.star}
          pinAccessibilityLabel={allSelectedPinned ? labels.select_unpin : labels.select_pin}
        />
      )}

      <AddChooserModal
        visible={chooserVisible}
        onClose={() => setChooserVisible(false)}
        onAddList={() => {
          setChooserVisible(false);
          navigation.navigate(ROUTES.CreateList);
        }}
        onAddCollection={() => {
          setChooserVisible(false);
          navigation.navigate(ROUTES.CreateCollection);
        }}
      />

      <ConfirmModal
        visible={deleteConfirmVisible}
        title={labels.select_delete_lists_confirm(selectedCount)}
        message={labels.select_delete_lists_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={onCancelDeleteConfirm}
        onConfirm={onConfirmDelete}
        destructive
      />
    </>
  );
}
