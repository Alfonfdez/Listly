import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseBackup } from '../../src/database/backupFormat';
import { DB_KEY_MAP } from '../../src/database/configDefaults';
import {
  buildPhoneBatteryFixture,
  serializePhoneBatteryFixture,
} from '../../scripts/generate-phone-fixture.mjs';

const APP_ROOT = process.env.LISTLY_APP_ROOT ?? process.cwd();
const FIXTURE_PATH = path.join(APP_ROOT, 'scripts', 'fixtures', 'phone-battery.json');
const CANONICAL_PHOTO_RE = /^item_photo_([a-f0-9]{64})\.jpg$/;

const readFixture = () => readFileSync(FIXTURE_PATH, 'utf8');
const toLf = (text: string) => text.replace(/\r\n/g, '\n');
const base64Of = (uri: string) => uri.slice(uri.indexOf(';base64,') + ';base64,'.length);

describe('phone battery fixture', () => {
  it('parses as a format-2 schema-11 backup with the expected coverage', () => {
    const backup = parseBackup(readFixture());
    const { collections, lists, items, vaults, config } = backup.data;

    expect(backup.app).toBe('Listly');
    expect(backup.kind).toBe('backup');
    expect(backup.formatVersion).toBe(2);
    expect(backup.schema).toBe(11);
    expect(collections).toHaveLength(4);
    expect(lists).toHaveLength(8);
    expect(items).toHaveLength(29);
    expect(vaults).toHaveLength(0);

    // Locking is exercised through the UI: both lock-ready lists have no photos.
    for (const name of ['Locked diary', 'To lock']) {
      const list = lists.find(entry => entry.name === name);
      expect(list).toBeDefined();
      const listItems = items.filter(item => item.list_id === list!.id);
      expect(listItems.length).toBeGreaterThan(0);
      expect(listItems.every(item => item.pictures === null)).toBe(true);
    }

    // Pinned + empty collections, pinned standalone list, standard and numeric
    // lists, and both override styles (explicit and inherit-global).
    expect(collections.some(collection => collection.pinned === 1)).toBe(true);
    const emptyCollection = collections.find(collection => collection.name === 'Empty collection');
    expect(emptyCollection).toBeDefined();
    expect(lists.some(list => list.collection_id === emptyCollection!.id)).toBe(false);
    expect(lists.some(list => list.pinned === 1 && list.collection_id === null)).toBe(true);
    expect(lists.some(list => list.kind === 'standard')).toBe(true);
    expect(lists.some(list => list.kind === 'numeric' && list.currency === 'currency_usd' && list.amount_format === 'dot')).toBe(true);
    expect(lists.some(list => list.kind === 'numeric' && list.currency === null && list.amount_format === null)).toBe(true);
    expect(lists.some(list => list.updated_at !== null)).toBe(true);

    expect(config).toHaveLength(18);
    for (const row of config) {
      expect(Object.keys(DB_KEY_MAP)).toContain(row.key);
    }
    expect(config).toEqual(expect.arrayContaining([
      { key: 'theme', value: 'dark' },
      { key: 'language', value: 'en' },
      { key: 'text_size', value: 'medium' },
      { key: 'currency', value: 'currency_euro' },
      { key: 'amount_format', value: 'comma' },
    ]));
  });

  it('keeps ids, foreign keys and container positions consistent', () => {
    const { collections, lists, items } = parseBackup(readFixture()).data;

    expect(new Set(collections.map(row => row.id)).size).toBe(collections.length);
    expect(new Set(lists.map(row => row.id)).size).toBe(lists.length);
    expect(new Set(items.map(row => row.id)).size).toBe(items.length);

    const collectionIds = new Set(collections.map(row => row.id));
    const listIds = new Set(lists.map(row => row.id));
    for (const list of lists) {
      if (list.collection_id !== null) expect(collectionIds.has(list.collection_id)).toBe(true);
    }
    for (const item of items) {
      expect(listIds.has(item.list_id)).toBe(true);
      expect(item.created_at.startsWith('2026-12-')).toBe(true);
      expect(item.updated_at.startsWith('2026-12-')).toBe(true);
    }

    // Positions are contiguous within every list and every list container.
    for (const list of lists) {
      const positions = items
        .filter(item => item.list_id === list.id)
        .map(item => item.position)
        .sort((a, b) => a - b);
      expect(positions).toEqual(positions.map((_, index) => index));
    }
    for (const container of [null, ...collectionIds]) {
      const positions = lists
        .filter(list => list.collection_id === container)
        .map(list => list.position)
        .sort((a, b) => a - b);
      expect(positions).toEqual(positions.map((_, index) => index));
    }
  });

  it('embeds canonical photos plus shared, legacy-duplicate and missing references', () => {
    const { items, photos } = parseBackup(readFixture()).data;
    const photoNames = Object.keys(photos);

    expect(photoNames).toHaveLength(4);
    const canonicalNames = photoNames.filter(name => CANONICAL_PHOTO_RE.test(name));
    expect(canonicalNames).toHaveLength(3);
    for (const name of canonicalNames) {
      const match = CANONICAL_PHOTO_RE.exec(name)!;
      const base64 = base64Of(photos[name]!);
      // The app names content-addressed photos by SHA-256 of the stored base64.
      expect(createHash('sha256').update(base64).digest('hex')).toBe(match[1]);
      expect(photos[name]).toMatch(/^data:image\/jpeg;base64,/);
    }

    const legacyName = 'item_photo_1700000000001_1.jpg';
    expect(photos[legacyName]).toBeDefined();
    const redName = canonicalNames.find(name => photos[name] === photos[legacyName]);
    expect(redName).toBeDefined();

    const itemPictures = items.map(item => item.pictures ?? '');
    expect(items.some(item => {
      const parsed = JSON.parse(item.pictures ?? '[]') as string[];
      return parsed.length === 3;
    })).toBe(true);
    expect(itemPictures.filter(value => value.includes(redName!)).length).toBeGreaterThanOrEqual(2);
    expect(itemPictures.some(value => value.includes(legacyName))).toBe(true);

    const missingName = `item_photo_${'a'.repeat(64)}.jpg`;
    expect(photos[missingName]).toBeUndefined();
    const missingItems = items.filter(item => (item.pictures ?? '').includes(missingName));
    expect(missingItems).toHaveLength(1);
  });

  it('matches the committed generator output regardless of checkout EOL', () => {
    const fixture = readFixture();
    expect(toLf(fixture)).toBe(toLf(serializePhoneBatteryFixture()));
    expect(serializePhoneBatteryFixture()).toBe(serializePhoneBatteryFixture());
    expect(buildPhoneBatteryFixture().data.items).toHaveLength(29);
  });

  it('keeps the states needed for progress, formatting and long-content checks', () => {
    const { lists, items } = parseBackup(readFixture()).data;
    const itemsOf = (name: string) => {
      const list = lists.find(entry => entry.name === name)!;
      return items.filter(item => item.list_id === list.id);
    };

    const groceries = itemsOf('Groceries');
    expect(groceries.some(item => item.checked === 1)).toBe(true);
    expect(groceries.some(item => item.checked === 0)).toBe(true);
    expect(groceries.some(item => item.note?.includes('\n') === true)).toBe(true);
    expect(groceries.some(item => item.name.length > 40)).toBe(true);

    const budget = itemsOf('Budget');
    expect(budget.some(item => item.checked === 1)).toBe(true);
    expect(budget.some(item => item.checked === 0)).toBe(true);
    expect(budget.some(item => item.amount_minor === null)).toBe(true);
    expect(budget.some(item => item.quantity === 0)).toBe(true);

    const fuel = itemsOf('Fuel');
    expect(fuel.every(item => item.checked === 0)).toBe(true);
    expect(fuel.some(item => item.amount_minor === 99999999)).toBe(true);
    expect(fuel.some(item => item.quantity === 9999)).toBe(true);

    const packing = itemsOf('Packing');
    expect(packing.every(item => item.checked === 1)).toBe(true);
  });
});
