import { describe, expect, it } from 'vitest';
import {
  buildPhotoLibrary,
  dataUriBytes,
  itemTotals,
} from '../../src/utils/photoLibraryBuild';
import type { PhotoEntry, PhotoItem } from '../../src/utils/photoLibrary';
import {
  DATA_PHOTO,
  LISTS,
  MISSING,
  PHOTO_1,
  PHOTO_2,
  photoItem,
} from '../helpers/photoLibraryFixture';

function photo(uri: string, bytes: number, missing = false): PhotoEntry {
  return { uri, bytes, missing, sharedWith: 1, owners: [] };
}

function item(id: number, photos: PhotoEntry[]): PhotoItem {
  return { id, name: `item-${id}`, position: 0, bytes: 0, photos };
}

describe('photoLibraryBuild', () => {
  it('decodes base64 data URI sizes and ignores non-data URIs', () => {
    expect(dataUriBytes('data:image/jpeg;base64,QUJD')).toBe(3);
    expect(dataUriBytes('data:image/jpeg;base64,QQ==')).toBe(1);
    expect(dataUriBytes('data:image/jpeg;base64,QUI=')).toBe(2);
    expect(dataUriBytes('file:///photo.jpg')).toBe(0);
  });

  it('counts distinct item totals and ignores missing photos in the count', () => {
    const present = photo(PHOTO_1, 1000);
    const missing = photo(MISSING, 0, true);
    const shared = photo(PHOTO_2, 500);

    expect(itemTotals([
      item(1, [present, present, missing]),
      item(2, [present, shared]),
    ])).toEqual({ bytes: 1500, photoCount: 2 });
    expect(itemTotals([])).toEqual({ bytes: 0, photoCount: 0 });
  });

  it('groups photos by list, sorts items and collects shared owners', () => {
    const { groups } = buildPhotoLibrary({
      items: [
        photoItem(1, 1, 'Milk', JSON.stringify([PHOTO_1, DATA_PHOTO]), 1),
        photoItem(2, 1, 'Bread', JSON.stringify([PHOTO_1]), 0),
        photoItem(3, 2, 'No photos', null, 0),
      ],
      lists: LISTS,
      files: [{ name: 'item_photo_1_1.jpg', size: 1000 }],
      web: false,
    });

    expect(groups.map(group => group.id)).toEqual([1]);
    expect(groups[0].items.map(entry => entry.name)).toEqual(['Bread', 'Milk']);
    const sharedPhoto = groups[0].items[0].photos[0];
    expect(sharedPhoto.sharedWith).toBe(2);
    expect(sharedPhoto.owners.map(owner => owner.itemName)).toEqual(['Milk', 'Bread']);
    expect(groups[0].bytes).toBe(1003);
    expect(groups[0].photoCount).toBe(2);
  });

  it('computes native and web sizes, missing files and summary estimates', () => {
    const native = buildPhotoLibrary({
      items: [
        photoItem(1, 1, 'Milk', JSON.stringify([PHOTO_1, DATA_PHOTO]), 0),
        photoItem(2, 1, 'No photos', null, 1),
        photoItem(3, 1, 'Missing', JSON.stringify([MISSING]), 2),
        photoItem(4, 2, 'Reports', JSON.stringify([PHOTO_2]), 0),
      ],
      lists: LISTS,
      files: [
        { name: 'item_photo_1_1.jpg', size: 1000 },
        { name: 'item_photo_2_2.jpg', size: 2000 },
        { name: 'item_photo_3_3.jpg', size: 500 },
      ],
      web: false,
    });
    expect(native.summary).toMatchObject({
      photoCount: 3,
      missingCount: 1,
      bytes: 3003,
      storedBytes: 3500,
      unlinkedBytes: 497,
    });
    expect(native.summary.backupEstimate).toBe(4096 + 3 * (18 + 32) + 1336 + 2668 + 668);

    const web = buildPhotoLibrary({
      items: [photoItem(1, 1, 'Web', JSON.stringify([DATA_PHOTO, PHOTO_1]), 0)],
      lists: [LISTS[0]],
      files: [],
      web: true,
      baseBytes: 5000,
    });
    expect(web.groups[0].items[0].photos.map(entry => ({
      bytes: entry.bytes,
      missing: entry.missing,
    }))).toEqual([
      { bytes: 3, missing: false },
      { bytes: 0, missing: true },
    ]);
    expect(web.summary).toMatchObject({
      photoCount: 1,
      missingCount: 1,
      bytes: 3,
      storedBytes: 3,
      unlinkedBytes: 0,
      backupEstimate: 4096 + 5000,
    });
  });

  it('returns an empty library with zero counts and a positive estimate', () => {
    const empty = buildPhotoLibrary({ items: [], lists: [], files: [], web: false });

    expect(empty.groups).toEqual([]);
    expect(empty.summary).toMatchObject({
      photoCount: 0,
      missingCount: 0,
      bytes: 0,
      storedBytes: 0,
      unlinkedBytes: 0,
    });
    expect(empty.summary.backupEstimate).toBeGreaterThan(0);
  });
});
