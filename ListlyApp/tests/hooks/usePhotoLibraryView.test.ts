import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react-native';
import { usePhotoLibraryView } from '../../src/hooks/usePhotoLibraryView';
import type { Collection } from '../../src/database/types';
import { photoRefKey } from '../../src/utils/photoQueries';
import type { PhotoLibrary } from '../../src/utils/photoLibrary';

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

describe('usePhotoLibraryView', () => {
  it('derives summary counts, rendered cards, standalone label and selectable refs', async () => {
    const { result } = await renderHook(() => usePhotoLibraryView({
      library: LIBRARY,
      collections: COLLECTIONS,
      query: '',
      missingOnly: false,
    }));

    expect(result.current.summary).toEqual(LIBRARY.summary);
    expect(result.current.photoCount).toBe(1);
    expect(result.current.missingCount).toBe(1);
    expect(result.current.cards.map(card => card.key)).toEqual(['collection-10', 'standalone']);
    expect(result.current.cards[0].collection?.name).toBe('Home');
    expect(result.current.cards[1].collection).toBeNull();
    expect(result.current.showStandaloneLabel).toBe(true);
    expect(result.current.visibleKeys).toEqual([REF_KEY]);
    expect(result.current.refsByKey.get(REF_KEY)).toEqual({ itemId: 1, uri: URI_1 });
    expect(result.current.missingUris).toEqual([MISSING]);
  });

  it('applies collection and missing filters while keeping missing cleanup library-wide', async () => {
    const initial = {
      library: LIBRARY,
      collections: COLLECTIONS,
      query: '',
      missingOnly: false,
    };
    const { result, rerender } = await renderHook(
      (props: typeof initial) => usePhotoLibraryView(props),
      { initialProps: initial },
    );

    await rerender({ ...initial, query: 'home' });

    expect(result.current.cards.map(card => card.key)).toEqual(['collection-10']);
    expect(result.current.visibleKeys).toEqual([REF_KEY]);
    expect(result.current.showStandaloneLabel).toBe(true);
    expect(result.current.missingUris).toEqual([MISSING]);

    await rerender({ ...initial, missingOnly: true });

    expect(result.current.cards.map(card => card.key)).toEqual(['standalone']);
    expect(result.current.visibleKeys).toEqual([]);
    expect(result.current.refsByKey.size).toBe(0);
    expect(result.current.showStandaloneLabel).toBe(false);
    expect(result.current.missingUris).toEqual([MISSING]);
  });

  it('handles a missing library before the first load', async () => {
    const { result } = await renderHook(() => usePhotoLibraryView({
      library: null,
      collections: [],
      query: '',
      missingOnly: false,
    }));

    expect(result.current.summary).toBeUndefined();
    expect(result.current.photoCount).toBe(0);
    expect(result.current.missingCount).toBe(0);
    expect(result.current.visibleKeys).toEqual([]);
    expect(result.current.refsByKey.size).toBe(0);
    expect(result.current.missingUris).toEqual([]);
    expect(result.current.cards).toEqual([]);
    expect(result.current.showStandaloneLabel).toBe(false);
  });
});
