import { useCallback, useState } from 'react';
import { itemPhotoRepo } from '../database';
import { ERROR_SCOPE, logError } from '../utils/errors';
import { PHOTO_CONFIRM, type PhotoConfirm } from '../constants/types';
import type { PhotoRef } from '../utils/photoLibrary';

interface Options {
  selectedIds: ReadonlySet<string>;
  refsByKey: ReadonlyMap<string, PhotoRef>;
  missingUris: string[];
  resetMissingFilter: () => void;
  exitSelectMode: () => void;
  clearListItemsCache: () => void;
  refresh: () => Promise<boolean>;
  reload: () => Promise<void>;
}

interface PhotoDeleteFlow {
  confirm: PhotoConfirm | null;
  busy: boolean;
  openDeleteConfirm: () => void;
  openMissingConfirm: () => void;
  closeConfirm: () => void;
  acceptDelete: () => Promise<void>;
}

/** Confirmation and delete/cleanup workflow for selected and missing photo references. */
export function usePhotoDeleteFlow({
  selectedIds,
  refsByKey,
  missingUris,
  resetMissingFilter,
  exitSelectMode,
  clearListItemsCache,
  refresh,
  reload,
}: Options): PhotoDeleteFlow {
  const [confirm, setConfirm] = useState<PhotoConfirm | null>(null);
  const [busy, setBusy] = useState(false);

  const openDeleteConfirm = useCallback(() => setConfirm(PHOTO_CONFIRM.delete), []);
  const openMissingConfirm = useCallback(() => setConfirm(PHOTO_CONFIRM.missing), []);
  const closeConfirm = useCallback(() => setConfirm(null), []);

  const acceptDelete = useCallback(async () => {
    if (busy || confirm === null) return;
    const refs = confirm === PHOTO_CONFIRM.delete
      ? [...selectedIds].map(key => refsByKey.get(key)).filter((ref): ref is PhotoRef => ref !== undefined)
      : [];
    const uris = confirm === PHOTO_CONFIRM.missing ? missingUris : [];
    if (confirm === PHOTO_CONFIRM.delete ? refs.length === 0 : uris.length === 0) {
      setConfirm(null);
      return;
    }
    setBusy(true);
    try {
      if (confirm === PHOTO_CONFIRM.delete) {
        await itemPhotoRepo.removePhotoRefs(refs);
      } else {
        await itemPhotoRepo.removePhotos(uris);
      }
      setConfirm(null);
      resetMissingFilter();
      exitSelectMode();
      clearListItemsCache();
      await refresh();
      await reload();
    } catch (error) {
      logError(ERROR_SCOPE.deletePhotos, error);
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  }, [
    busy,
    confirm,
    selectedIds,
    refsByKey,
    missingUris,
    resetMissingFilter,
    exitSelectMode,
    clearListItemsCache,
    refresh,
    reload,
  ]);

  return {
    confirm,
    busy,
    openDeleteConfirm,
    openMissingConfirm,
    closeConfirm,
    acceptDelete,
  };
}
