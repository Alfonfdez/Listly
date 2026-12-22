import { describe, expect, it } from 'vitest';
import { buildPhotoLibrary } from '../../src/utils/photoLibrary';
import { filterPhotoLibrary } from '../../src/utils/photoQueries';
import { groupPhotoGroupsByCollection, photoCards } from '../../src/utils/photoBands';
import type { Item } from '../../src/database/types';

function item(id: number, listId: number, name: string, pictures: string | null, position = 0): Item {
  return {
    id,
    list_id: listId,
    name,
    checked: 0,
    note: null,
    position,
    created_at: 'x',
    updated_at: 'x',
    pictures,
    amount_minor: null,
    quantity: 0,
  };
}

const DATA_PHOTO = 'data:image/jpeg;base64,QUJD';

describe('photoBands', () => {
  it('groups list sections into collection bands and standalone lists', () => {
    const { groups } = buildPhotoLibrary({
      items: [
        item(1, 1, 'Milk', JSON.stringify([DATA_PHOTO]), 0),
        item(2, 2, 'Reports', JSON.stringify([DATA_PHOTO]), 0),
        item(3, 3, 'Someday', JSON.stringify([DATA_PHOTO]), 0),
      ],
      lists: [
        { id: 1, name: 'Groceries', color: '#22D3EE', icon: 'cart-outline', collection_id: 1 },
        { id: 2, name: 'Reports', color: '#34D399', icon: 'briefcase-outline', collection_id: 1 },
        { id: 3, name: 'Someday', color: '#F59E0B', icon: 'time-outline', collection_id: null },
      ],
      files: [],
      web: true,
    });

    const bands = groupPhotoGroupsByCollection(groups, [
      { id: 1, name: 'Home', color: '#A855F7', icon: 'folder-outline' },
      { id: 9, name: 'Empty', color: '#6366F1', icon: 'albums-outline' },
    ]);

    expect(bands.collections).toHaveLength(1);
    expect(bands.collections[0]).toMatchObject({ id: 1, name: 'Home', photoCount: 1, bytes: 3 });
    expect(bands.collections[0].lists.map(list => list.name)).toEqual(['Groceries', 'Reports']);
    expect(bands.standalone.map(list => list.name)).toEqual(['Someday']);

    const withoutCollections = groupPhotoGroupsByCollection(groups, []);
    expect(withoutCollections.collections).toEqual([]);
    expect(withoutCollections.standalone.map(list => list.name)).toEqual(['Groceries', 'Reports', 'Someday']);

    const cards = photoCards(bands);
    expect(cards.map(card => card.key)).toEqual(['collection-1', 'standalone']);
    expect(cards[0].lists.map(list => list.name)).toEqual(['Groceries', 'Reports']);
    expect(cards[1].collection).toBeNull();
    expect(cards[1].lists.map(list => list.name)).toEqual(['Someday']);
    expect(photoCards({ collections: [], standalone: [] })).toEqual([]);
  });

  it('counts a shared file once in the list, the collection and the summary', () => {
    const shared = 'data:image/jpeg;base64,QUJD';
    const { groups, summary } = buildPhotoLibrary({
      items: [
        item(1, 1, 'Milk', JSON.stringify([shared]), 0),
        item(2, 2, 'Reports', JSON.stringify([shared, shared]), 0),
      ],
      lists: [
        { id: 1, name: 'Groceries', color: '#22D3EE', icon: 'cart-outline', collection_id: 1 },
        { id: 2, name: 'Reports', color: '#34D399', icon: 'briefcase-outline', collection_id: 1 },
      ],
      files: [],
      web: true,
    });

    expect(groups[0]).toMatchObject({ bytes: 3, photoCount: 1 });
    expect(groups[1]).toMatchObject({ bytes: 3, photoCount: 1 });
    expect(summary).toMatchObject({ bytes: 3, photoCount: 1 });

    const bands = groupPhotoGroupsByCollection(groups, [
      { id: 1, name: 'Home', color: '#A855F7', icon: 'folder-outline' },
    ]);
    expect(bands.collections[0]).toMatchObject({ bytes: 3, photoCount: 1 });
    expect(photoCards(bands)[0].collection).toMatchObject({ bytes: 3, photoCount: 1 });

    const filtered = filterPhotoLibrary(groups, 'milk', false, new Map([[1, 'Home']]));
    expect(filtered[0]).toMatchObject({ bytes: 3, photoCount: 1 });

    // The item keeps what it shows: its two references to the same file.
    expect(groups[1].items[0].bytes).toBe(6);
  });
});
