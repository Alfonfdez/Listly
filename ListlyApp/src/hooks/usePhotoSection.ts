import { useCallback, useState } from 'react';
import { MAX_ITEM_PICTURES } from '../constants/types';
import { ERROR_SCOPE, logError, runSafely, type ErrorScope } from '../utils/errors';

interface Options {
  photos: string[];
  onRemovePhoto: (uri: string) => void | Promise<void>;
}

function runAction(action: () => void | Promise<void>, scope: ErrorScope): void {
  try {
    const result = action();
    if (result) runSafely(result, scope);
  } catch (error) {
    logError(scope, error);
  }
}

/** Picker/confirmation dialog state and handlers for the item photo section. */
export function usePhotoSection({ photos, onRemovePhoto }: Options) {
  const [sourceModalVisible, setSourceModalVisible] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null);

  const openSourceModal = useCallback(() => setSourceModalVisible(true), []);
  const closeSourceModal = useCallback(() => setSourceModalVisible(false), []);

  const handleSourceOption = useCallback((action: () => void | Promise<void>) => {
    setSourceModalVisible(false);
    runAction(action, ERROR_SCOPE.addPhoto);
  }, []);

  const requestPhotoDelete = useCallback((uri: string) => setPhotoToDelete(uri), []);
  const cancelPhotoDelete = useCallback(() => setPhotoToDelete(null), []);

  const handleConfirmDelete = useCallback(() => {
    if (photoToDelete) {
      runAction(() => onRemovePhoto(photoToDelete), ERROR_SCOPE.deletePhotos);
    }
    setPhotoToDelete(null);
  }, [photoToDelete, onRemovePhoto]);

  const canAddMore = photos.length < MAX_ITEM_PICTURES;

  return {
    sourceModalVisible,
    openSourceModal,
    closeSourceModal,
    handleSourceOption,
    photoToDelete,
    requestPhotoDelete,
    cancelPhotoDelete,
    handleConfirmDelete,
    canAddMore,
  };
}
