import { useCallback, useState } from 'react';
import { MAX_ITEM_PICTURES } from '../constants/types';

interface Options {
  photos: string[];
  onRemovePhoto: (uri: string) => void | Promise<void>;
}

/** Picker/confirmation dialog state and handlers for the item photo section. */
export function usePhotoSection({ photos, onRemovePhoto }: Options) {
  const [sourceModalVisible, setSourceModalVisible] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null);

  const openSourceModal = useCallback(() => setSourceModalVisible(true), []);
  const closeSourceModal = useCallback(() => setSourceModalVisible(false), []);

  const handleSourceOption = useCallback((action: () => void | Promise<void>) => {
    setSourceModalVisible(false);
    void action();
  }, []);

  const requestPhotoDelete = useCallback((uri: string) => setPhotoToDelete(uri), []);
  const cancelPhotoDelete = useCallback(() => setPhotoToDelete(null), []);

  const handleConfirmDelete = useCallback(() => {
    if (photoToDelete) {
      void onRemovePhoto(photoToDelete);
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
