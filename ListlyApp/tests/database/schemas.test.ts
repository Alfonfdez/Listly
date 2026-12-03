import { describe, expect, it } from 'vitest';
import { collectionSchema, itemSchema, listSchema, configSchema } from '../../src/database/schemas';
import { DEFAULT_CONFIG, decodeConfigValue, sanitizeConfig, sanitizeConfigPatch } from '../../src/database/configDefaults';
import { LANGUAGES } from '../../src/constants/languages';
import { AMOUNT_FORMATS, LIST_LAYOUTS, TEXT_SIZES, THEMES } from '../../src/constants/types';

const VALID_LIST = { id: 1, name: 'Work Tasks', color: '#22D3EE', icon: 'briefcase-outline', created_at: '2026-09-05 08:00:00', position: 0, collection_id: null, pinned: 0, kind: 'standard', currency: null, amount_format: null };

describe('schemas', () => {
  describe('listSchema', () => {
    it('accepts a fully valid row', () => {
      expect(listSchema.parse(VALID_LIST)).toEqual(VALID_LIST);
    });

    it('normalizes pasted line breaks in the name', () => {
      expect(listSchema.parse({ ...VALID_LIST, name: 'Milk\n  Eggs\nBread' }).name).toBe('Milk Eggs Bread');
    });

    it('rejects a non-integer id', () => {
      expect(() => listSchema.parse({ ...VALID_LIST, id: 1.5 })).toThrow();
      expect(() => listSchema.parse({ ...VALID_LIST, id: '1' })).toThrow();
    });

    it('accepts nullable and explicit numeric format overrides', () => {
      expect(listSchema.parse({ ...VALID_LIST, currency: 'currency_euro', amount_format: 'comma' })).toMatchObject({
        currency: 'currency_euro',
        amount_format: 'comma',
      });
      expect(listSchema.parse({ ...VALID_LIST, currency: null, amount_format: null })).toMatchObject({
        currency: null,
        amount_format: null,
      });
      expect(() => listSchema.parse({ ...VALID_LIST, currency: 'currency_xyz' })).toThrow();
      expect(() => listSchema.parse({ ...VALID_LIST, amount_format: 'space' })).toThrow();
    });

    it('rejects a missing required field', () => {
      expect(() => listSchema.parse({ ...VALID_LIST, name: undefined })).toThrow();
      expect(() => listSchema.parse({ ...VALID_LIST, color: undefined })).toThrow();
    });

    it('rejects pinned values outside 0/1', () => {
      expect(() => listSchema.parse({ ...VALID_LIST, pinned: 2 })).toThrow();
      expect(() => listSchema.parse({ ...VALID_LIST, pinned: -1 })).toThrow();
    });
  });

  describe('itemSchema', () => {
    const VALID_ITEM = { id: 10, list_id: 1, name: 'Milk', checked: 0, note: null, position: 0, created_at: '2026-09-05 08:00:00', updated_at: '2026-09-05 08:00:00', pictures: null, amount_minor: null, quantity: 0 };

    it('accepts a fully valid row', () => {
      expect(itemSchema.parse(VALID_ITEM)).toEqual(VALID_ITEM);
      expect(itemSchema.parse({ ...VALID_ITEM, checked: 1 })).toEqual({ ...VALID_ITEM, checked: 1 });
    });

    it('normalizes pasted line breaks in the name', () => {
      expect(itemSchema.parse({ ...VALID_ITEM, name: 'Milk\nEggs' }).name).toBe('Milk Eggs');
    });

    it('rejects checked values outside 0/1', () => {
      expect(() => itemSchema.parse({ ...VALID_ITEM, checked: 2 })).toThrow();
      expect(() => itemSchema.parse({ ...VALID_ITEM, checked: -1 })).toThrow();
    });

    it('rejects non-integer list_id or missing required fields', () => {
      expect(() => itemSchema.parse({ ...VALID_ITEM, list_id: 1.5 })).toThrow();
      expect(() => itemSchema.parse({ ...VALID_ITEM, name: undefined })).toThrow();
    });

    it('rejects a missing updated_at', () => {
      const { updated_at: _removed, ...withoutUpdatedAt } = VALID_ITEM;
      expect(() => itemSchema.parse(withoutUpdatedAt)).toThrow();
    });
  });

  describe('collectionSchema', () => {
    const VALID_COLLECTION = { id: 2, name: 'Home', color: '#22D3EE', icon: 'albums-outline', created_at: 'x', position: 0, pinned: 0 };

    it('accepts a fully valid row', () => {
      expect(collectionSchema.parse(VALID_COLLECTION)).toEqual(VALID_COLLECTION);
    });

    it('normalizes pasted line breaks in the name', () => {
      expect(collectionSchema.parse({ ...VALID_COLLECTION, name: 'Home\n  To-do' }).name).toBe('Home To-do');
    });
  });

  describe('configSchema', () => {
    it('accepts the full default config', () => {
      expect(configSchema.parse(DEFAULT_CONFIG)).toEqual(DEFAULT_CONFIG);
    });

    it('accepts all valid enum values', () => {
      expect(
        configSchema.parse({
          theme: THEMES.dark,
          language: LANGUAGES.es,
          textSize: TEXT_SIZES.large,
          currency: 'currency_euro',
          amountFormat: AMOUNT_FORMATS.comma,
          homeCollectionsLayout: LIST_LAYOUTS.list,
          homeListsLayout: LIST_LAYOUTS.grid,
          collectionsLayout: LIST_LAYOUTS.list,
          collectionDetailLayout: LIST_LAYOUTS.list,
          listsLayout: LIST_LAYOUTS.grid,
          showNotes: false,
          showPhotos: false,
          editShowNotes: false,
          editShowPhotos: false,
          showNotesNumeric: false,
          showPhotosNumeric: false,
          editShowNotesNumeric: false,
          editShowPhotosNumeric: false,
        }),
      ).toEqual({
        theme: THEMES.dark,
        language: LANGUAGES.es,
        textSize: TEXT_SIZES.large,
        currency: 'currency_euro',
        amountFormat: AMOUNT_FORMATS.comma,
        homeCollectionsLayout: LIST_LAYOUTS.list,
        homeListsLayout: LIST_LAYOUTS.grid,
        collectionsLayout: LIST_LAYOUTS.list,
        collectionDetailLayout: LIST_LAYOUTS.list,
        listsLayout: LIST_LAYOUTS.grid,
        showNotes: false,
        showPhotos: false,
        editShowNotes: false,
        editShowPhotos: false,
        showNotesNumeric: false,
        showPhotosNumeric: false,
        editShowNotesNumeric: false,
        editShowPhotosNumeric: false,
      });
    });

    it('rejects a non-boolean visibility flag', () => {
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, showNotes: 'yes' })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, showPhotos: 1 })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, editShowNotes: 'no' })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, editShowPhotos: 0 })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, showNotesNumeric: 'yes' })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, showPhotosNumeric: 1 })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, editShowNotesNumeric: 'no' })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, editShowPhotosNumeric: 0 })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, currency: 'currency_xyz' })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, amountFormat: 'space' })).toThrow();
    });

    it('rejects an invalid list layout', () => {
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, homeCollectionsLayout: 'columns' })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, homeListsLayout: 'columns' })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, collectionsLayout: 'columns' })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, collectionDetailLayout: 'columns' })).toThrow();
      expect(() => configSchema.parse({ ...DEFAULT_CONFIG, listsLayout: 'columns' })).toThrow();
    });

    it('rejects an invalid theme', () => {
      expect(() => configSchema.parse({ theme: 'neon', language: LANGUAGES.en, textSize: TEXT_SIZES.medium })).toThrow();
    });

    it('rejects an invalid textSize', () => {
      expect(() => configSchema.parse({ theme: THEMES.system, language: LANGUAGES.en, textSize: 'huge' })).toThrow();
    });

    it('rejects an invalid language', () => {
      expect(() => configSchema.parse({ theme: THEMES.system, language: 'fr', textSize: TEXT_SIZES.medium })).toThrow();
    });
  });

  describe('sanitizeConfig', () => {
    it('passes through a valid config unchanged', () => {
      expect(sanitizeConfig(DEFAULT_CONFIG)).toEqual(DEFAULT_CONFIG);
    });

    it('repairs only the invalid field', () => {
      const broken = { ...DEFAULT_CONFIG, theme: 'neon', language: LANGUAGES.es } as never;
      expect(sanitizeConfig(broken)).toEqual({ ...DEFAULT_CONFIG, language: LANGUAGES.es });
    });

    it('repairs an invalid textSize without touching the other settings', () => {
      const broken = { ...DEFAULT_CONFIG, textSize: 'huge', showNotes: false } as never;
      expect(sanitizeConfig(broken)).toEqual({ ...DEFAULT_CONFIG, showNotes: false });
    });

    it('repairs an invalid language without touching the theme', () => {
      const broken = { ...DEFAULT_CONFIG, language: 'xx', theme: THEMES.dark } as never;
      expect(sanitizeConfig(broken)).toEqual({ ...DEFAULT_CONFIG, theme: THEMES.dark });
    });

    it('keeps a valid non-default language', () => {
      const config = { ...DEFAULT_CONFIG, language: LANGUAGES.fr } as never;
      expect(sanitizeConfig(config)).toEqual({ ...DEFAULT_CONFIG, language: LANGUAGES.fr });
    });
  });

  describe('sanitizeConfigPatch', () => {
    it('keeps the valid keys and drops the invalid ones', () => {
      expect(sanitizeConfigPatch({ theme: 'neon' as never, showNotes: false })).toEqual({ showNotes: false });
    });

    it('returns an empty patch when every key is invalid', () => {
      expect(sanitizeConfigPatch({ textSize: 'huge' as never })).toEqual({});
    });
  });

  describe('decodeConfigValue', () => {
    it('decodes the two accepted boolean literals', () => {
      expect(decodeConfigValue('showNotes', 'true')).toBe(true);
      expect(decodeConfigValue('showNotes', '1')).toBe(true);
      expect(decodeConfigValue('showNotes', 'false')).toBe(false);
      expect(decodeConfigValue('showNotes', '0')).toBe(false);
    });

    it('returns null for anything that is not a boolean literal', () => {
      expect(decodeConfigValue('showNotes', 'TRUE')).toBeNull();
      expect(decodeConfigValue('showNotes', 'yes')).toBeNull();
      expect(decodeConfigValue('showNotes', '')).toBeNull();
    });

    it('passes non-boolean values through as strings', () => {
      expect(decodeConfigValue('theme', 'dark')).toBe('dark');
      expect(decodeConfigValue('language', 'fr')).toBe('fr');
    });
  });

  describe('toConfigRows', () => {
    it('maps every config key to its storage key', async () => {
      const { DB_KEY_OF, toConfigRows } = await import('../../src/database/configDefaults');
      const rows = toConfigRows(DEFAULT_CONFIG);
      expect(rows).toHaveLength(Object.keys(DEFAULT_CONFIG).length);
      for (const key of Object.keys(DEFAULT_CONFIG) as (keyof typeof DEFAULT_CONFIG)[]) {
        expect(rows).toContainEqual({ key: DB_KEY_OF[key], value: String(DEFAULT_CONFIG[key]) });
      }
    });
  });
});
