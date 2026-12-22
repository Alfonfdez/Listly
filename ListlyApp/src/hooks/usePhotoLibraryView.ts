import { useMemo } from 'react';
import type { Collection } from '../database/types';
import type { PhotoLibrary } from '../utils/photoLibrary';
import { buildPhotoLibraryView, type PhotoLibraryView } from '../utils/photoLibraryView';

interface Options {
  library: PhotoLibrary | null;
  collections: readonly Pick<Collection, 'id' | 'name' | 'color' | 'icon'>[];
  query: string;
  missingOnly: boolean;
}

/** Derived photo-library view for the Photos screen: filters, cards and selectable refs. */
export function usePhotoLibraryView({
  library,
  collections,
  query,
  missingOnly,
}: Options): PhotoLibraryView {
  return useMemo(
    () => buildPhotoLibraryView({ library, collections, query, missingOnly }),
    [library, collections, query, missingOnly],
  );
}
