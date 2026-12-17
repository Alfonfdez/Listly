import { describe, expect, it } from 'vitest';
import { buildPhotoLibraryView } from '../../src/utils/photoLibraryView';
import type { Collection } from '../../src/database/types';
import type { PhotoLibrary } from '../../src/utils/photoLibrary';
import { photoRefKey } from '../../src/utils/photoQueries';

const URI_1 = 'file:///data/user/0/com.listly.app/files/item_photo_1_1.jpg';
const MISSING = 'file:///data/user/0/com.listly.app/files/item_photo_9_9.jpg';
const OWNER = { listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Milk' };

const COLLECTIONS: Pick<Collection, 'id' | 'name' | 'color' | 'icon'>[] = [
  { id: 10, name: 'Home', color: '#A855F7', icon: 'folder-outline' },
];

const LIBRARY: PhotoLibrary = {
  groups: [
    {
      id: 1,
      name: 'Groceries',
      color: '#22D3EE',
      icon: 'cart-outline',
      collectionId: 10,
      bytes: 1024,
      photoCount: 1,
      items: [
        {
          id: 1,
          name: 'Milk',
          position: 0,
          bytes: 1024,
          photos: [{ uri: URI_1, bytes: 1024, missing: false, sharedWith: 1, owners: [OWNER] }],
        },
      ],
    },
    {
      id: 2,
      name: 'Work',
      color: '#34D399',
      icon: 'briefcase-outline',
      collectionId: null,
      bytes: 0,
      photoCount: 0,
      items: [
        {
          id: 2,
          name: 'Report',
          position: 0,
          bytes: 0,
          photos: [{
            uri: MISSING,
            bytes: 0,
            missing: true,
            sharedWith: 1,
            owners: [{ listId: 2, listName: 'Work', itemId: 2, itemName: 'Report' }],
          }],
        },
      ],
    },
  ],
  summary: {
    photoCount: 1,
    bytes: 1024,
    missingCount: 1,
    storedBytes: 1024,
    unlinkedBytes: 0,
    backupEstimate: 8000,
  },
};

const REF_KEY = photoRefKey({ itemId: 1, uri: URI_1 });

function view(overrides: Partial<Parameters<typeof buildPhotoLibraryView>[0]> = {}) {
  return buildPhotoLibraryView({
    library: LIBRARY,
    collections: COLLECTIONS,
    query: '',
    missingOnly: false,
    ...overrides,
  });
}

describe('buildPhotoLibraryView', () => {
  it('returns empty defaults for a null library', () => {
    expect(view({ library: null, collections: [] })).toEqual({
      summary: undefined,
      photoCount: 0,
      missingCount: 0,
      visibleKeys: [],
      refsByKey: new Map(),
      missingUris: [],
      cards: [],
      showStandaloneLabel: false,
    });
  });

  it('derives summary counts, cards, standalone label, visible refs and missing URIs', () => {
    const result = view();
    expect(result.summary).toBe(LIBRARY.summary);
    expect(result.photoCount).toBe(1);
    expect(result.missingCount).toBe(1);
    expect(result.cards.map(card => card.key)).toEqual(['collection-10', 'standalone']);
    expect(result.showStandaloneLabel).toBe(true);
    expect(result.visibleKeys).toEqual([REF_KEY]);
    expect(result.refsByKey.get(REF_KEY)).toEqual({ itemId: 1, uri: URI_1 });
    expect(result.missingUris).toEqual([MISSING]);
  });

  it('filters cards and visible keys by collection query while keeping missing URIs library-wide', () => {
    const result = view({ query: 'home' });
    expect(result.cards.map(card => card.key)).toEqual(['collection-10']);
    expect(result.visibleKeys).toEqual([REF_KEY]);
    expect(result.showStandaloneLabel).toBe(true);
    expect(result.missingUris).toEqual([MISSING]);
  });

  it('applies missingOnly nulling visible refs while keeping the missing cleanup list', () => {
    const result = view({ missingOnly: true });
    expect(result.cards.map(card => card.key)).toEqual(['standalone']);
    expect(result.visibleKeys).toEqual([]);
    expect(result.refsByKey.size).toBe(0);
    expect(result.showStandaloneLabel).toBe(false);
    expect(result.missingUris).toEqual([MISSING]);
  });

  it('treats a whitespace-only query like an empty query', () => {
    expect(view({ query: '   ' }).cards.map(card => card.key)).toEqual(
      view({ query: '' }).cards.map(card => card.key),
    );
    expect(view({ query: '   ' }).visibleKeys).toEqual([REF_KEY]);
  });
});
