import { useLabels } from '../hooks/useLabels';
import type { CollectionWithCounts } from '../database/types';
import { COLLECTION_DELETE_MODES, type CollectionDeleteMode } from '../constants/types';
import CollectionDeleteModal from './CollectionDeleteModal';
import ConfirmModal from './ConfirmModal';

interface Props {
  selectedCollections: CollectionWithCounts[];
  standaloneListCount: number;
  collectionDeleteVisible: boolean;
  combinedDeleteVisible: boolean;
  onConfirmCollectionDelete: (mode: CollectionDeleteMode) => void | Promise<void>;
  onCloseCollectionDelete: () => void;
  onConfirmCombinedDelete: () => void | Promise<void>;
  onCloseCombinedDelete: () => void;
}

/** Collection and combined selection deletion modals for the list screens. */
export default function ListsSelectionModals({
  selectedCollections,
  standaloneListCount,
  collectionDeleteVisible,
  combinedDeleteVisible,
  onConfirmCollectionDelete,
  onCloseCollectionDelete,
  onConfirmCombinedDelete,
  onCloseCombinedDelete,
}: Props) {
  const labels = useLabels();

  return (
    <>
      <CollectionDeleteModal
        visible={collectionDeleteVisible}
        collections={selectedCollections}
        standaloneListCount={standaloneListCount}
        onMove={() => void onConfirmCollectionDelete(COLLECTION_DELETE_MODES.move)}
        onDelete={() => void onConfirmCollectionDelete(COLLECTION_DELETE_MODES.cascade)}
        onCancel={onCloseCollectionDelete}
      />

      <ConfirmModal
        visible={combinedDeleteVisible}
        title={labels.collection_delete_combined_title(selectedCollections.length, standaloneListCount)}
        message={standaloneListCount > 0 ? labels.collection_delete_combined_message : labels.collection_delete_empty_many_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={onCloseCombinedDelete}
        onConfirm={() => void onConfirmCombinedDelete()}
        destructive
      />
    </>
  );
}
