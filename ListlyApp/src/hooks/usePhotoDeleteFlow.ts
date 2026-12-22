import { useCallback, useRef, useState } from 'react';
import { itemPhotoRepo } from '../database';
import { ERROR_SCOPE, logError } from '../utils/errors';
import { PHOTO_CONFIRM, PHOTO_DELETE_TARGET_KINDS, type PhotoConfirm } from '../constants/types';
import { resolvePhotoDeleteTargets } from '../utils/photoDeleteTargets';
import type { PhotoRef } from '../utils/photoQueries';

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
  // Blocks a second confirm landing in the same tick before `busy` renders.
  const busyRef = useRef(false);

  const openDeleteConfirm = useCallback(() => setConfirm(PHOTO_CONFIRM.delete), []);
  const openMissingConfirm = useCallback(() => setConfirm(PHOTO_CONFIRM.missing), []);
  const closeConfirm = useCallback(() => setConfirm(null), []);

  const acceptDelete = useCallback(async () => {
    if (busy || busyRef.current || confirm === null) return;
    const target = resolvePhotoDeleteTargets({ confirm, selectedIds, refsByKey, missingUris });
    if (target.kind === PHOTO_DELETE_TARGET_KINDS.empty) {
      setConfirm(null);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      if (target.kind === PHOTO_DELETE_TARGET_KINDS.refs) {
        await itemPhotoRepo.removePhotoRefs(target.refs);
      } else {
        await itemPhotoRepo.removePhotos(target.uris);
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
      busyRef.current = false;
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
