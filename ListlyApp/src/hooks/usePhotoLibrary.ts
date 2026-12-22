import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { itemRepo, listRepo } from '../database';
import { isWeb } from '../utils/platform';
import { listStoredPhotoFiles } from '../utils/itemPhotos';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { buildPhotoLibrary, type PhotoLibrary } from '../utils/photoLibrary';
import { estimateBackupBaseBytes } from '../utils/byteSize';

interface PhotoLibraryState {
  library: PhotoLibrary | null;
  loading: boolean;
  error: boolean;
}

/** Loads every item's photos, per-list sizes and the stored/unlinked totals. */
export function usePhotoLibrary() {
  const { dataVersion } = useApp();
  const [state, setState] = useState<PhotoLibraryState>({ library: null, loading: true, error: false });
  const loadSeq = useRef(0);

  const load = useCallback(async () => {
    const seq = loadSeq.current + 1;
    loadSeq.current = seq;
    try {
      const [items, lists] = await Promise.all([
        itemRepo.listAll(),
        listRepo.list(),
      ]);
      if (seq !== loadSeq.current) return;
      const baseBytes = estimateBackupBaseBytes(items, lists);
      const library = buildPhotoLibrary({
        items,
        lists,
        files: listStoredPhotoFiles(),
        web: isWeb,
        baseBytes,
      });
      setState({ library, loading: false, error: false });
    } catch (error) {
      if (seq !== loadSeq.current) return;
      logError(ERROR_SCOPE.loadPhotos, error);
      setState(current => ({ ...current, loading: false, error: true }));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, dataVersion]);

  useEffect(() => () => {
    // Invalidate an in-flight load so it cannot update state after unmount.
    loadSeq.current += 1;
  }, []);

  return { ...state, reload: load };
}
