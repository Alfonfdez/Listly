import { describe, expect, it } from 'vitest';
import {
  DB_KEY_OF,
  DEFAULT_CONFIG,
  LAYOUT_CONFIG_KEYS,
  OPTIONAL_FIELD_FLAG_KEYS,
  OPTIONAL_FIELD_GROUPS,
} from '../../src/database/configDefaults';
import { LIST_LAYOUTS } from '../../src/constants/types';

describe('config key constants', () => {
  it('pins the layout config keys and maps each to a valid layout value', () => {
    expect(LAYOUT_CONFIG_KEYS).toEqual({
      homeCollections: 'homeCollectionsLayout',
      homeLists: 'homeListsLayout',
      collections: 'collectionsLayout',
      collectionDetail: 'collectionDetailLayout',
      lists: 'listsLayout',
    });
    const layoutValues = Object.values(LIST_LAYOUTS);
    for (const key of Object.values(LAYOUT_CONFIG_KEYS)) {
      expect(layoutValues).toContain(DEFAULT_CONFIG[key]);
    }
  });

  it('pins the optional-field flag keys and keeps them boolean in defaults', () => {
    expect(OPTIONAL_FIELD_FLAG_KEYS).toEqual({
      showNotes: 'showNotes',
      showPhotos: 'showPhotos',
      editShowNotes: 'editShowNotes',
      editShowPhotos: 'editShowPhotos',
      showNotesNumeric: 'showNotesNumeric',
      showPhotosNumeric: 'showPhotosNumeric',
      editShowNotesNumeric: 'editShowNotesNumeric',
      editShowPhotosNumeric: 'editShowPhotosNumeric',
    });
    for (const key of Object.values(OPTIONAL_FIELD_FLAG_KEYS)) {
      expect(typeof DEFAULT_CONFIG[key]).toBe('boolean');
    }
  });

  it('maps the standard and numeric optional-field groups to their flag keys', () => {
    expect(OPTIONAL_FIELD_GROUPS.standard).toEqual({
      showNotes: 'showNotes',
      showPhotos: 'showPhotos',
      editShowNotes: 'editShowNotes',
      editShowPhotos: 'editShowPhotos',
    });
    expect(OPTIONAL_FIELD_GROUPS.numeric).toEqual({
      showNotes: 'showNotesNumeric',
      showPhotos: 'showPhotosNumeric',
      editShowNotes: 'editShowNotesNumeric',
      editShowPhotos: 'editShowPhotosNumeric',
    });
  });

  it('keeps standard and numeric groups disjoint and covering all eight flags', () => {
    const standard: string[] = Object.values(OPTIONAL_FIELD_GROUPS.standard);
    const numeric: string[] = Object.values(OPTIONAL_FIELD_GROUPS.numeric);
    expect(standard.some(key => numeric.includes(key))).toBe(false);
    expect(new Set([...standard, ...numeric])).toEqual(
      new Set(Object.values(OPTIONAL_FIELD_FLAG_KEYS)),
    );
  });

  it('keeps all config key constants unique and present in DB_KEY_OF', () => {
    const keys = [
      ...Object.values(LAYOUT_CONFIG_KEYS),
      ...Object.values(OPTIONAL_FIELD_FLAG_KEYS),
    ];
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) {
      expect(DB_KEY_OF[key]).toBeDefined();
    }
  });
});
