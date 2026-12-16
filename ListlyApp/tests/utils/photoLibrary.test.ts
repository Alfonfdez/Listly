import { describe, expect, it } from 'vitest';
import { backupPercent, buildPhotoLibrary, dataUriBytes } from '../../src/utils/photoLibrary';
import {
  DATA_PHOTO,
  LISTS,
  MISSING,
  PHOTO_1,
  makePhotoLibrary,
  photoItem,
} from '../helpers/photoLibraryFixture';

describe('photoLibrary', () => {
  it('groups photos by list and sorts items by position', () => {
    const { groups } = makePhotoLibrary();

    expect(groups.map(group => group.name)).toEqual(['Groceries', 'Work']);
    expect(groups[0].items.map(entry => entry.name)).toEqual(['Milk', 'Missing']);
    expect(groups[0].photoCount).toBe(2);
    expect(groups[1].photoCount).toBe(1);
  });

  it('computes per-photo, item, group and stored sizes', () => {
    const { groups } = makePhotoLibrary();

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
    const { summary } = makePhotoLibrary();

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
      items: [photoItem(1, 1, 'Milk', JSON.stringify([PHOTO_1]), 0)],
      lists: LISTS,
      files: [{ name: 'item_photo_1_1.jpg', size: 1000 }],
      web: false,
      baseBytes: 500,
    });
    expect(native.summary.backupEstimate).toBe(500 + 4096 + (18 + 32 + 1336));

    const web = buildPhotoLibrary({
      items: [photoItem(1, 1, 'Milk', JSON.stringify([DATA_PHOTO]), 0)],
      lists: LISTS,
      files: [],
      web: true,
      baseBytes: 5000,
    });
    expect(web.summary.backupEstimate).toBe(4096 + 5000);
  });

  it('treats a foreign file URI as missing on web and sizes data URIs', () => {
    const { groups, summary } = buildPhotoLibrary({
      items: [photoItem(1, 1, 'Web', JSON.stringify([DATA_PHOTO, PHOTO_1]), 0)],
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
        photoItem(1, 1, 'Milk', JSON.stringify([DATA_PHOTO]), 0),
        photoItem(2, 1, 'Bread', JSON.stringify([DATA_PHOTO, DATA_PHOTO]), 1),
        photoItem(3, 2, 'Report', JSON.stringify([DATA_PHOTO]), 0),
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
});
