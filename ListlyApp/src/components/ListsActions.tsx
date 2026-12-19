import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { ROUTES, type ListViewMode, type NavigationProp } from '../constants/types';
import ListsFab from './ListsFab';
import ListsSelectionBar from './ListsSelectionBar';
import ListsActionsDialogs from './ListsActionsDialogs';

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
  const [chooserVisible, setChooserVisible] = useState(false);

  return (
    <>
      {!selectMode ? (
        <ListsFab
          mode={mode}
          collectionId={collectionId}
          onOpenChooser={() => setChooserVisible(true)}
        />
      ) : (
        <ListsSelectionBar
          selectedCount={selectedCount}
          allSelectedPinned={allSelectedPinned}
          onPinPress={onPinPress}
          onOpenDeleteConfirm={onOpenDeleteConfirm}
          onExitSelectMode={onExitSelectMode}
        />
      )}

      <ListsActionsDialogs
        chooserVisible={chooserVisible}
        onCloseChooser={() => setChooserVisible(false)}
        onAddList={() => {
          setChooserVisible(false);
          navigation.navigate(ROUTES.CreateList);
        }}
        onAddCollection={() => {
          setChooserVisible(false);
          navigation.navigate(ROUTES.CreateCollection);
        }}
        deleteConfirmVisible={deleteConfirmVisible}
        selectedCount={selectedCount}
        onCancelDeleteConfirm={onCancelDeleteConfirm}
        onConfirmDelete={onConfirmDelete}
      />
    </>
  );
}
