import { describe, expect, it } from 'vitest';
import {
  backupPercent,
  buildPhotoLibrary,
  dataUriBytes,
  estimateBackupBaseBytes,
  filterPhotoLibrary,
  groupPhotoGroupsByCollection,
  missingPhotoUris,
  photoCards,
  photoRefKey,
  visiblePhotoRefs,
  type PhotoGroup,
} from '../../src/utils/photoLibrary';
import type { Item, List } from '../../src/database/types';
import { utf8ByteLength } from '../../src/utils/byteSize';

const LISTS: Pick<List, 'id' | 'name' | 'color' | 'icon' | 'collection_id'>[] = [
  { id: 1, name: 'Groceries', color: '#22D3EE', icon: 'cart-outline', collection_id: null },
  { id: 2, name: 'Work', color: '#34D399', icon: 'briefcase-outline', collection_id: null },
];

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

const PHOTO_1 = 'file:///data/user/0/com.listly.app/files/item_photo_1_1.jpg';
const PHOTO_2 = 'file:///data/user/0/com.listly.app/files/item_photo_2_2.jpg';
const MISSING = 'file:///data/user/0/com.listly.app/files/item_photo_9_9.jpg';
const DATA_PHOTO = 'data:image/jpeg;base64,QUJD';

function library() {
  return buildPhotoLibrary({
    items: [
      item(1, 1, 'Milk', JSON.stringify([PHOTO_1, DATA_PHOTO]), 0),
      item(2, 1, 'No photos', null, 1),
      item(3, 1, 'Missing', JSON.stringify([MISSING]), 2),
      item(4, 2, 'Reports', JSON.stringify([PHOTO_2]), 0),
    ],
    lists: LISTS,
    files: [
      { name: 'item_photo_1_1.jpg', size: 1000 },
      { name: 'item_photo_2_2.jpg', size: 2000 },
      { name: 'item_photo_3_3.jpg', size: 500 }, // not referenced: locked/orphan
    ],
    web: false,
  });
}

describe('photoLibrary', () => {
  it('groups photos by list and sorts items by position', () => {
    const { groups } = library();

    expect(groups.map(group => group.name)).toEqual(['Groceries', 'Work']);
    expect(groups[0].items.map(entry => entry.name)).toEqual(['Milk', 'Missing']);
    expect(groups[0].photoCount).toBe(2);
    expect(groups[1].photoCount).toBe(1);
  });

  it('computes per-photo, item, group and stored sizes', () => {
    const { groups } = library();

    expect(groups[0].items[0].photos[0]).toEqual({
      uri: PHOTO_1,
      bytes: 1000,
      missing: false,
      sharedWith: 1,
      owners: [{ listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Milk' }],
    });
    expect(groups[0].items[0].photos[1]).toEqual({
      uri: DATA_PHOTO,
      bytes: 3,
      missing: false,
      sharedWith: 1,
      owners: [{ listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Milk' }],
    });
    expect(groups[0].items[1].photos[0]).toEqual({
      uri: MISSING,
      bytes: 0,
      missing: true,
      sharedWith: 1,
      owners: [{ listId: 1, listName: 'Groceries', itemId: 3, itemName: 'Missing' }],
    });
    expect(groups[0].bytes).toBe(1003);
    expect(groups[1].bytes).toBe(2000);
  });

  it('summarises visible, missing, unlinked and backup sizes', () => {
    const { summary } = library();

    expect(summary.photoCount).toBe(3);
    expect(summary.missingCount).toBe(1);
    expect(summary.bytes).toBe(3003);
    expect(summary.storedBytes).toBe(3500);
    expect(summary.unlinkedBytes).toBe(497);
    // 4 KB JSON overhead + per-file key/prefix + base64 payload of each file.
    expect(summary.backupEstimate).toBe(4096 + 3 * (18 + 32) + 1336 + 2668 + 668);
  });

  it('includes the supplied JSON base in the backup estimate', () => {
    const native = buildPhotoLibrary({
      items: [item(1, 1, 'Milk', JSON.stringify([PHOTO_1]), 0)],
      lists: LISTS,
      files: [{ name: 'item_photo_1_1.jpg', size: 1000 }],
      web: false,
      baseBytes: 500,
    });
    expect(native.summary.backupEstimate).toBe(500 + 4096 + (18 + 32 + 1336));

    const web = buildPhotoLibrary({
      items: [item(1, 1, 'Milk', JSON.stringify([DATA_PHOTO]), 0)],
      lists: LISTS,
      files: [],
      web: true,
      baseBytes: 5000,
    });
    expect(web.summary.backupEstimate).toBe(4096 + 5000);
  });

  it('estimates the backup base without copying the photo payload', () => {
    const pictures = JSON.stringify([`data:image/jpeg;base64,${'A'.repeat(1000)}`]);
    const items = [item(1, 1, 'Milk', pictures, 0)];

    expect(estimateBackupBaseBytes(items, LISTS)).toBe(
      utf8ByteLength(JSON.stringify({ items, lists: LISTS })),
    );
  });

  it('treats a foreign file URI as missing on web and sizes data URIs', () => {
    const { groups, summary } = buildPhotoLibrary({
      items: [item(1, 1, 'Web', JSON.stringify([DATA_PHOTO, PHOTO_1]), 0)],
      lists: LISTS,
      files: [],
      web: true,
    });

    expect(groups[0].items[0].photos[0]).toEqual({
      uri: DATA_PHOTO,
      bytes: 3,
      missing: false,
      sharedWith: 1,
      owners: [{ listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Web' }],
    });
    expect(groups[0].items[0].photos[1]).toEqual({
      uri: PHOTO_1,
      bytes: 0,
      missing: true,
      sharedWith: 1,
      owners: [{ listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Web' }],
    });
    expect(summary.storedBytes).toBe(3);
    expect(summary.unlinkedBytes).toBe(0);
  });

  it('counts the distinct items that share a photo', () => {
    const { groups } = buildPhotoLibrary({
      items: [
        item(1, 1, 'Milk', JSON.stringify([DATA_PHOTO]), 0),
        item(2, 1, 'Bread', JSON.stringify([DATA_PHOTO, DATA_PHOTO]), 1),
        item(3, 2, 'Report', JSON.stringify([DATA_PHOTO]), 0),
      ],
      lists: LISTS,
      files: [],
      web: true,
    });

    const photos = groups.flatMap(group => group.items).flatMap(entry => entry.photos);
    expect(photos).toHaveLength(4);
    expect(photos.every(photo => photo.sharedWith === 3)).toBe(true);
    expect(photos[0].owners.map(owner => owner.itemName)).toEqual(['Milk', 'Bread', 'Report']);
  });

  it('lists visible references per item and keys them by item', () => {
    const { groups } = library();
    const refs = visiblePhotoRefs(filterPhotoLibrary(groups, '', false));

    expect(refs).toEqual([
      { itemId: 1, uri: PHOTO_1 },
      { itemId: 1, uri: DATA_PHOTO },
      { itemId: 4, uri: PHOTO_2 },
    ]);
    expect(photoRefKey(refs[0])).toBe(`1:${PHOTO_1}`);
  });

  it('filters by list name, item name and missing references', () => {
    const { groups } = library();

    expect(filterPhotoLibrary(groups, 'grocer', false).map(group => group.name)).toEqual(['Groceries']);
    expect(filterPhotoLibrary(groups, 'reports', false)[0].items.map(entry => entry.name)).toEqual(['Reports']);

    const missing = filterPhotoLibrary(groups, '', true);
    expect(missing).toHaveLength(1);
    expect(missing[0].items[0].photos.map(photo => photo.missing)).toEqual([true]);
    expect(filterPhotoLibrary(groups, 'nothing', false)).toEqual([]);
  });

  it('keeps a list when its collection name matches', () => {
    const groups = library().groups.map(group => ({ ...group, collectionId: 1 }));
    const collectionNames = new Map([[1, 'Home']]);

    expect(filterPhotoLibrary(groups, 'grocer', false).map(group => group.name)).toEqual(['Groceries']);
    expect(filterPhotoLibrary(groups, '', false, collectionNames)).toHaveLength(2);
    expect(filterPhotoLibrary(groups, 'home', false, collectionNames).map(group => group.name)).toEqual([
      'Groceries',
      'Work',
    ]);
  });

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

  it('reports the missing photo URIs without duplicates', () => {
    const { groups } = library();

    expect(missingPhotoUris(groups)).toEqual([MISSING]);
  });

  it('decodes base64 data URI sizes', () => {
    expect(dataUriBytes('data:image/jpeg;base64,QUJD')).toBe(3);
    expect(dataUriBytes('data:image/jpeg;base64,QQ==')).toBe(1);
    expect(dataUriBytes('data:image/jpeg;base64,QUI=')).toBe(2);
    expect(dataUriBytes('file:///photo.jpg')).toBe(0);
  });

  it('clamps the backup percentage', () => {
    expect(backupPercent(0)).toBe(0);
    expect(backupPercent(50 * 1024 * 1024)).toBe(50);
    expect(backupPercent(200 * 1024 * 1024)).toBe(100);
  });

  it('handles an empty library', () => {
    const empty = buildPhotoLibrary({ items: [], lists: [], files: [], web: false });

    expect(empty.groups).toEqual([]);
    expect(empty.summary.photoCount).toBe(0);
    expect(empty.summary.backupEstimate).toBeGreaterThan(0);
  });

  it('exposes the filtered groups as a group type', () => {
    const groups: PhotoGroup[] = filterPhotoLibrary(library().groups, '', false);
    expect(groups[0].items.length).toBeGreaterThan(0);
  });
});
