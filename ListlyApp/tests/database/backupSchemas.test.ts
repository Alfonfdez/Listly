import { describe, expect, it } from 'vitest';
import {
  BACKUP_FORMAT_VERSION,
  configRowSchema,
  LEGACY_MAX_QUANTITY,
  snapshotSchema,
} from '../../src/database/backupSchemas';
import {
  MAX_CONFIG_KEY_LENGTH,
  MAX_CONFIG_VALUE_LENGTH,
  MAX_ICON_NAME_LENGTH,
  MAX_ITEM_PICTURES,
  MAX_LIST_NAME_LENGTH,
} from '../../src/constants/types';
import { MAX_PHOTO_URI_LENGTH } from '../../src/utils/photoUri';

const PHOTO_NAME = `item_photo_${'a'.repeat(64)}.jpg`;
const PHOTO_URI = `file:///data/user/0/com.listly.app/files/${PHOTO_NAME}`;
const DATA_URI = 'data:image/jpeg;base64,AAAA';

interface RawList {
  id: number;
  name: string;
  color: string;
  icon: string;
  created_at: string;
  position: number;
  collection_id?: number | null;
  pinned?: 0 | 1;
  kind?: string;
  currency?: string | null;
  amount_format?: string | null;
}

interface RawItem {
  id: number;
  list_id: number;
  name: string;
  checked: 0 | 1;
  note: string | null;
  position: number;
  created_at: string;
  updated_at?: string;
  pictures: string | null;
  amount_minor?: number | null;
  quantity?: number;
}

interface RawSnapshot {
  app: string;
  kind: string;
  formatVersion: number;
  exportedAt: string;
  schema: number;
  data: {
    lists: RawList[];
    items: RawItem[];
    config: { key: string; value: string }[];
    photos?: Record<string, string>;
  };
}

function rawSnapshot(overrides: Partial<RawSnapshot> = {}): RawSnapshot {
  return {
    app: 'Listly',
    kind: 'backup',
    formatVersion: 1,
    exportedAt: '2026-01-01',
    schema: 10,
    data: {
      lists: [{
        id: 1,
        name: 'Groceries',
        color: '#22D3EE',
        icon: 'cart-outline',
        created_at: 'x',
        position: 0,
      }],
      items: [{
        id: 1,
        list_id: 1,
        name: 'Milk',
        checked: 0,
        note: null,
        position: 0,
        created_at: 'x',
        pictures: null,
      }],
      config: [],
    },
    ...overrides,
  };
}

describe('backupSchemas', () => {
  it('applies defaults to a minimal snapshot, list and item', () => {
    const parsed = snapshotSchema.parse(rawSnapshot());

    expect(parsed.data.collections).toEqual([]);
    expect(parsed.data.vaults).toEqual([]);
    expect(parsed.data.photos).toEqual({});
    expect(parsed.data.lists[0]).toMatchObject({
      collection_id: null,
      pinned: 0,
      kind: 'standard',
      currency: null,
      amount_format: null,
    });
    expect(parsed.data.items[0]).toMatchObject({
      updated_at: 'x',
      amount_minor: null,
      quantity: 0,
      pictures: null,
    });
  });

  it('normalizes names and rejects invalid colors, icons and name lengths', () => {
    const normalized = rawSnapshot();
    normalized.data.lists[0]!.name = 'List\n  Name';
    expect(snapshotSchema.parse(normalized).data.lists[0]!.name).toBe('List Name');

    const badColor = rawSnapshot();
    badColor.data.lists[0]!.color = 'red';
    expect(snapshotSchema.safeParse(badColor).success).toBe(false);

    const longName = rawSnapshot();
    longName.data.lists[0]!.name = 'a'.repeat(MAX_LIST_NAME_LENGTH + 1);
    expect(snapshotSchema.safeParse(longName).success).toBe(false);

    const badIcon = rawSnapshot();
    badIcon.data.lists[0]!.icon = 'x'.repeat(MAX_ICON_NAME_LENGTH + 1);
    expect(snapshotSchema.safeParse(badIcon).success).toBe(false);
  });

  it('accepts app pictures and rejects unsafe or excessive picture lists', () => {
    const withPictures = (pictures: string | null) => {
      const raw = rawSnapshot();
      raw.data.items[0]!.pictures = pictures;
      return snapshotSchema.safeParse(raw).success;
    };

    expect(withPictures(null)).toBe(true);
    expect(withPictures(JSON.stringify([PHOTO_URI]))).toBe(true);
    expect(withPictures(JSON.stringify([DATA_URI]))).toBe(true);
    expect(withPictures(JSON.stringify(['file:///data/user/0/com.listly.app/databases/listly.db']))).toBe(false);
    expect(withPictures(JSON.stringify(['not-a-uri']))).toBe(false);
    expect(withPictures(JSON.stringify([null]))).toBe(false);
    expect(withPictures(JSON.stringify(Array.from({ length: MAX_ITEM_PICTURES + 1 }, () => PHOTO_URI)))).toBe(false);
  });

  it('validates embedded photo payloads', () => {
    const withPhotos = (photos: Record<string, string>) => {
      const raw = rawSnapshot();
      raw.data.photos = photos;
      return snapshotSchema.safeParse(raw).success;
    };

    expect(withPhotos({ [PHOTO_NAME]: DATA_URI })).toBe(true);
    expect(withPhotos({ 'bad.jpg': DATA_URI })).toBe(false);
    expect(withPhotos({ [PHOTO_NAME]: 'file:///cache/photo.jpg' })).toBe(false);
    expect(withPhotos({ [PHOTO_NAME]: `${DATA_URI}${'a'.repeat(MAX_PHOTO_URI_LENGTH)}` })).toBe(false);
  });

  it('validates format literals, config rows and legacy quantities', () => {
    expect(snapshotSchema.safeParse(rawSnapshot({ app: 'Other' })).success).toBe(false);
    expect(snapshotSchema.safeParse(rawSnapshot({ kind: 'other' })).success).toBe(false);
    expect(snapshotSchema.safeParse(rawSnapshot({ formatVersion: BACKUP_FORMAT_VERSION + 1 })).success).toBe(false);

    expect(configRowSchema.safeParse({ key: '', value: 'x' }).success).toBe(false);
    expect(configRowSchema.safeParse({
      key: 'k'.repeat(MAX_CONFIG_KEY_LENGTH + 1),
      value: 'x',
    }).success).toBe(false);
    expect(configRowSchema.safeParse({
      key: 'language',
      value: 'x'.repeat(MAX_CONFIG_VALUE_LENGTH + 1),
    }).success).toBe(false);

    const legacy = rawSnapshot();
    legacy.data.items[0]!.quantity = LEGACY_MAX_QUANTITY;
    expect(snapshotSchema.parse(legacy).data.items[0]!.quantity).toBe(LEGACY_MAX_QUANTITY);

    const tooLarge = rawSnapshot();
    tooLarge.data.items[0]!.quantity = LEGACY_MAX_QUANTITY + 1;
    expect(snapshotSchema.safeParse(tooLarge).success).toBe(false);
  });
});
