import { describe, expect, it } from 'vitest';
import { nonMissingPhotoCount, photoCellMeta } from '../../src/utils/photoItemMeta';
import { photoRefKey } from '../../src/utils/photoQueries';
import { en } from '../../src/i18n/en';
import type { PhotoEntry, PhotoOwner } from '../../src/utils/photoLibrary';

function owner(itemId: number, itemName: string): PhotoOwner {
  return { listId: 1, listName: 'Groceries', itemId, itemName };
}

function photo(uri: string, overrides: Partial<PhotoEntry> = {}): PhotoEntry {
  return {
    uri,
    bytes: 100,
    missing: false,
    sharedWith: 1,
    owners: [],
    ...overrides,
  };
}

describe('photoItemMeta', () => {
  it('counts only non-missing photos', () => {
    expect(nonMissingPhotoCount([])).toBe(0);
    expect(nonMissingPhotoCount([
      photo('a'),
      photo('b', { missing: true }),
      photo('c', { missing: true }),
      photo('d'),
    ])).toBe(2);
  });

  it('derives the selected state from the item-scoped reference key', () => {
    const entry = photo('a');
    const key = photoRefKey({ itemId: 7, uri: 'a' });

    expect(photoCellMeta({
      itemId: 7,
      photo: entry,
      selectedIds: new Set([key]),
      labels: en,
    }).selected).toBe(true);

    expect(photoCellMeta({
      itemId: 7,
      photo: entry,
      selectedIds: new Set(),
      labels: en,
    }).selected).toBe(false);

    expect(photoCellMeta({
      itemId: 8,
      photo: entry,
      selectedIds: new Set([key]),
      labels: en,
    }).selected).toBe(false);
  });

  it('returns no shared caption without owners or with only the current item', () => {
    expect(photoCellMeta({
      itemId: 7,
      photo: photo('a'),
      selectedIds: new Set(),
      labels: en,
    }).sharedCaption).toBeNull();

    expect(photoCellMeta({
      itemId: 7,
      photo: photo('a', { owners: [owner(7, 'Milk')] }),
      selectedIds: new Set(),
      labels: en,
    }).sharedCaption).toBeNull();
  });

  it('uses the single other owner caption and excludes the current item', () => {
    const result = photoCellMeta({
      itemId: 7,
      photo: photo('a', {
        owners: [owner(7, 'Milk'), owner(9, 'Bread')],
      }),
      selectedIds: new Set(),
      labels: en,
    });
    expect(result.sharedCaption).toBe(en.photos_also_in('Bread'));
  });

  it('uses the count caption for multiple other owners', () => {
    const result = photoCellMeta({
      itemId: 7,
      photo: photo('a', {
        owners: [owner(7, 'Milk'), owner(9, 'Bread'), owner(10, 'Eggs')],
      }),
      selectedIds: new Set(),
      labels: en,
    });
    expect(result.sharedCaption).toBe(en.photos_also_in_count(2));
  });
});
