import type { Collection } from '../database/types';
import { groupPhotoGroupsByCollection, photoCards, type PhotoCard } from './photoBands';
import type { PhotoLibrary, PhotoSummary } from './photoLibrary';
import {
  filterPhotoLibrary,
  missingPhotoUris,
  photoRefKey,
  visiblePhotoRefs,
  type PhotoRef,
} from './photoQueries';

export interface PhotoLibraryView {
  summary: PhotoSummary | undefined;
  photoCount: number;
  missingCount: number;
  visibleKeys: string[];
  refsByKey: Map<string, PhotoRef>;
  missingUris: string[];
  cards: PhotoCard[];
  showStandaloneLabel: boolean;
}

/** Derived photo-library view: summary counts, filtered cards and selectable refs. */
export function buildPhotoLibraryView({
  library,
  collections,
  query,
  missingOnly,
}: {
  library: PhotoLibrary | null;
  collections: readonly Pick<Collection, 'id' | 'name' | 'color' | 'icon'>[];
  query: string;
  missingOnly: boolean;
}): PhotoLibraryView {
  const groups = library?.groups ?? [];
  const summary = library?.summary;
  const photoCount = summary?.photoCount ?? 0;
  const missingCount = summary?.missingCount ?? 0;
  const collectionNameById = new Map(collections.map(collection => [collection.id, collection.name]));
  const visibleGroups = filterPhotoLibrary(groups, query, missingOnly, collectionNameById);
  const bands = groupPhotoGroupsByCollection(visibleGroups, collections);
  const visibleRefs = visiblePhotoRefs(visibleGroups);
  const visibleKeys = visibleRefs.map(photoRefKey);
  const refsByKey = new Map(visibleRefs.map(ref => [photoRefKey(ref), ref]));
  const missingUris = missingPhotoUris(groups);
  const cards = photoCards(bands);
  const showStandaloneLabel = cards.some(card => card.collection !== null);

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
