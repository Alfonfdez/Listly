import type { Collection } from '../database/types';
import { itemTotals, type PhotoGroup } from './photoLibrary';

export interface PhotoCollectionGroup {
  id: number;
  name: string;
  color: string;
  icon: string;
  lists: PhotoGroup[];
  /** Distinct files behind its lists: a shared URI counts once. */
  bytes: number;
  /** Distinct visible photos behind its lists. */
  photoCount: number;
}

export interface PhotoCollectionBands {
  collections: PhotoCollectionGroup[];
  standalone: PhotoGroup[];
}

/** One renderable card: a collection with its lists, or the standalone lists. */
export interface PhotoCard {
  key: string;
  collection: PhotoCollectionGroup | null;
  lists: PhotoGroup[];
}

export const PHOTO_CARD_KEYS = {
  collectionPrefix: 'collection-',
  standalone: 'standalone',
} as const;

/** Turns the collection bands into the list of cards the screen renders. */
export function photoCards(bands: PhotoCollectionBands): PhotoCard[] {
  const cards: PhotoCard[] = bands.collections.map(band => ({
    key: `${PHOTO_CARD_KEYS.collectionPrefix}${band.id}`,
    collection: band,
    lists: band.lists,
  }));
  if (bands.standalone.length > 0) {
    cards.push({ key: PHOTO_CARD_KEYS.standalone, collection: null, lists: bands.standalone });
  }
  return cards;
}

/**
 * Lifts the flat list groups into their collections, preserving the list order
 * inside each band and the collection order. Lists without a collection (or a
 * deleted one) stay in `standalone`.
 */
export function groupPhotoGroupsByCollection(
  groups: readonly PhotoGroup[],
  collections: readonly Pick<Collection, 'id' | 'name' | 'color' | 'icon'>[],
): PhotoCollectionBands {
  const byId = new Map(collections.map(collection => [collection.id, collection]));
  const listsByCollection = new Map<number, PhotoGroup[]>();
  const standalone: PhotoGroup[] = [];

  for (const group of groups) {
    if (group.collectionId !== null && byId.has(group.collectionId)) {
      const lists = listsByCollection.get(group.collectionId);
      if (lists) lists.push(group);
      else listsByCollection.set(group.collectionId, [group]);
    } else {
      standalone.push(group);
    }
  }

  const bands = collections.flatMap(collection => {
    const lists = listsByCollection.get(collection.id);
    if (!lists || lists.length === 0) return [];
    const totals = itemTotals(lists.flatMap(list => list.items));
    return [{
      id: collection.id,
      name: collection.name,
      color: collection.color,
      icon: collection.icon,
      lists,
      bytes: totals.bytes,
      photoCount: totals.photoCount,
    }];
  });

  return { collections: bands, standalone };
}
