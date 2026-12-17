import { useLabels } from '../../hooks/useLabels';
import { PHOTO_CONFIRM, type PhotoConfirm } from '../../constants/types';
import type { PhotoOwnersTarget } from '../../utils/photoLibrary';
import ConfirmModal from '../ConfirmModal';
import PhotoViewer from '../PhotoViewer';
import PhotoOwnersSheet from './PhotoOwnersSheet';

interface Props {
  confirm: PhotoConfirm | null;
  busy: boolean;
  selectedCount: number;
  missingCount: number;
  onConfirmCancel: () => void;
  onConfirmDelete: () => void | Promise<void>;
  ownersFor: PhotoOwnersTarget | null;
  onCloseOwners: () => void;
  onOpenList: (listId: number) => void;
  viewer: { photos: string[]; index: number } | null;
  onCloseViewer: () => void;
}

/** Confirmation, owners sheet and photo viewer modals for the Photos screen. */
export default function PhotosScreenModals({
  confirm,
  busy,
  selectedCount,
  missingCount,
  onConfirmCancel,
  onConfirmDelete,
  ownersFor,
  onCloseOwners,
  onOpenList,
  viewer,
  onCloseViewer,
}: Props) {
  const labels = useLabels();

  return (
    <>
      <ConfirmModal
        visible={confirm !== null}
        title={
          confirm === PHOTO_CONFIRM.delete
            ? labels.photos_delete_title(selectedCount)
            : labels.photos_remove_missing_title(missingCount)
        }
        message={confirm === PHOTO_CONFIRM.delete ? labels.photos_delete_message : labels.photos_remove_missing_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={confirm === PHOTO_CONFIRM.delete ? labels.select_delete : labels.photos_remove_missing}
        destructive
        busy={busy}
        onCancel={onConfirmCancel}
        onConfirm={() => void onConfirmDelete()}
      />

      <PhotoOwnersSheet
        ownersFor={ownersFor}
        onClose={onCloseOwners}
        onOpenList={onOpenList}
      />

      <PhotoViewer
        photos={viewer?.photos ?? []}
        visible={viewer !== null}
        selectedIndex={viewer?.index ?? 0}
        onClose={onCloseViewer}
      />
    </>
  );
}
