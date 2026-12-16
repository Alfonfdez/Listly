import { useMemo } from 'react';
import type { Collection } from '../database/types';
import {
  filterPhotoLibrary,
  missingPhotoUris,
  photoRefKey,
  visiblePhotoRefs,
  type PhotoRef,
} from '../utils/photoQueries';
import type { PhotoLibrary, PhotoSummary } from '../utils/photoLibrary';
import {
  groupPhotoGroupsByCollection,
  photoCards,
  type PhotoCard,
} from '../utils/photoBands';

interface Options {
  library: PhotoLibrary | null;
  collections: readonly Pick<Collection, 'id' | 'name' | 'color' | 'icon'>[];
  query: string;
  missingOnly: boolean;
}

interface PhotoLibraryView {
  summary: PhotoSummary | undefined;
  photoCount: number;
  missingCount: number;
  visibleKeys: string[];
  refsByKey: Map<string, PhotoRef>;
  missingUris: string[];
  cards: PhotoCard[];
  showStandaloneLabel: boolean;
}

/** Derived photo-library view for the Photos screen: filters, cards and selectable refs. */
export function usePhotoLibraryView({
  library,
  collections,
  query,
  missingOnly,
}: Options): PhotoLibraryView {
  const groups = useMemo(() => library?.groups ?? [], [library]);
  const summary = library?.summary;
  const photoCount = summary?.photoCount ?? 0;
  const missingCount = summary?.missingCount ?? 0;
  const collectionNameById = useMemo(
    () => new Map(collections.map(collection => [collection.id, collection.name])),
    [collections],
  );
  const visibleGroups = useMemo(
    () => filterPhotoLibrary(groups, query, missingOnly, collectionNameById),
    [groups, query, missingOnly, collectionNameById],
  );
  const bands = useMemo(
    () => groupPhotoGroupsByCollection(visibleGroups, collections),
    [visibleGroups, collections],
  );
  const visibleRefs = useMemo(() => visiblePhotoRefs(visibleGroups), [visibleGroups]);
  const visibleKeys = useMemo(() => visibleRefs.map(photoRefKey), [visibleRefs]);
  const refsByKey = useMemo(() => new Map(visibleRefs.map(ref => [photoRefKey(ref), ref])), [visibleRefs]);
  const missingUris = useMemo(() => missingPhotoUris(groups), [groups]);
  const cards = useMemo(() => photoCards(bands), [bands]);
  const showStandaloneLabel = useMemo(
    () => cards.some(card => card.collection !== null),
    [cards],
  );

  return {
    summary,
    photoCount,
    missingCount,
    visibleKeys,
    refsByKey,
    missingUris,
    cards,
    showStandaloneLabel,
  };
}
