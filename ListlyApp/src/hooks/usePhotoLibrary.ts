import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { itemRepo, listRepo } from '../database';
import { isWeb } from '../utils/platform';
import { listStoredPhotoFiles } from '../utils/itemPhotos';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { buildPhotoLibrary, type PhotoLibrary } from '../utils/photoLibrary';

interface PhotoLibraryState {
  library: PhotoLibrary | null;
  loading: boolean;
  error: boolean;
}

/** Loads every item's photos, per-list sizes and the stored/unlinked totals. */
export function usePhotoLibrary() {
  const { dataVersion } = useApp();
  const [state, setState] = useState<PhotoLibraryState>({ library: null, loading: true, error: false });

  const load = useCallback(async () => {
    try {
      const [items, lists] = await Promise.all([
        itemRepo.listAll(),
        listRepo.list(),
      ]);
      const library = buildPhotoLibrary({
        items,
        lists,
        files: listStoredPhotoFiles(),
        web: isWeb,
      });
      setState({ library, loading: false, error: false });
    } catch (error) {
      logError(ERROR_SCOPE.loadPhotos, error);
      setState(current => ({ ...current, loading: false, error: true }));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, dataVersion]);

  return { ...state, reload: load };
}
