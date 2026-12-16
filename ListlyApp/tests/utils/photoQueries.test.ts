import { describe, expect, it } from 'vitest';
import {
  filterPhotoLibrary,
  missingPhotoUris,
  photoRefKey,
  visiblePhotoRefs,
} from '../../src/utils/photoQueries';
import type { PhotoGroup } from '../../src/utils/photoLibrary';
import {
  DATA_PHOTO,
  MISSING,
  PHOTO_1,
  PHOTO_2,
  makePhotoLibrary,
} from '../helpers/photoLibraryFixture';

describe('photoQueries', () => {
  it('lists visible references per item and keys them by item', () => {
    const { groups } = makePhotoLibrary();
    const refs = visiblePhotoRefs(filterPhotoLibrary(groups, '', false));

    expect(refs).toEqual([
      { itemId: 1, uri: PHOTO_1 },
      { itemId: 1, uri: DATA_PHOTO },
      { itemId: 4, uri: PHOTO_2 },
    ]);
    expect(photoRefKey(refs[0])).toBe(`1:${PHOTO_1}`);
  });

  it('filters by list name, item name and missing references', () => {
    const { groups } = makePhotoLibrary();

    expect(filterPhotoLibrary(groups, 'grocer', false).map(group => group.name)).toEqual(['Groceries']);
    expect(filterPhotoLibrary(groups, 'reports', false)[0].items.map(entry => entry.name)).toEqual(['Reports']);

    const missing = filterPhotoLibrary(groups, '', true);
    expect(missing).toHaveLength(1);
    expect(missing[0].items[0].photos.map(photo => photo.missing)).toEqual([true]);
    expect(filterPhotoLibrary(groups, 'nothing', false)).toEqual([]);
  });

  it('keeps a list when its collection name matches', () => {
    const groups = makePhotoLibrary().groups.map(group => ({ ...group, collectionId: 1 }));
    const collectionNames = new Map([[1, 'Home']]);

    expect(filterPhotoLibrary(groups, 'grocer', false).map(group => group.name)).toEqual(['Groceries']);
    expect(filterPhotoLibrary(groups, '', false, collectionNames)).toHaveLength(2);
    expect(filterPhotoLibrary(groups, 'home', false, collectionNames).map(group => group.name)).toEqual([
      'Groceries',
      'Work',
    ]);
  });

  it('reports the missing photo URIs without duplicates', () => {
    const { groups } = makePhotoLibrary();

    expect(missingPhotoUris(groups)).toEqual([MISSING]);
  });

  it('exposes the filtered groups as a group type', () => {
    const groups: PhotoGroup[] = filterPhotoLibrary(makePhotoLibrary().groups, '', false);
    expect(groups[0].items.length).toBeGreaterThan(0);
  });
});
