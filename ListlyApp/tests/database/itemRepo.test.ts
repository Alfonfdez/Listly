import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DatabaseHandle } from '../../src/database/types';
import { initSqlJsOnce, openDatabaseSync, resetMockDatabase } from './sqliteMock';
import { migrateTestDatabase } from './migrateTestDatabase';
import { dbTimestamp } from '../../src/utils/formatters';
import type { collectionRepo } from '../../src/database/repositories/collectionRepo';
import type { listRepo } from '../../src/database/repositories/listRepo';
import type { itemRepo } from '../../src/database/repositories/itemRepo';

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

const photoMocks = vi.hoisted(() => ({
  deleteItemPhotos: vi.fn(),
}));

vi.mock('../../src/utils/itemPhotos', async () => {
  const actual = await vi.importActual<typeof import('../../src/utils/itemPhotos')>('../../src/utils/itemPhotos');
  return {
    ...actual,
    deleteItemPhotos: photoMocks.deleteItemPhotos,
  };
});

photoMocks.deleteItemPhotos.mockImplementation(async () => {});

await import('expo-sqlite');

function expectStamped(value: string, before: string, after: string): void {
  // `dbTimestamp()` has second granularity, so assert the value lies within the
  // bracket captured around the write instead of equalling a fresh timestamp.
  expect(value >= before && value <= after).toBe(true);
}

type Backend = {
  collections: typeof collectionRepo;
  lists: typeof listRepo;
  items: typeof itemRepo;
};

async function createBackend(): Promise<Backend> {
  vi.resetModules();
  resetMockDatabase();
  const db = openDatabaseSync('Listly.db') as unknown as DatabaseHandle;
  await db.execAsync('PRAGMA foreign_keys = ON;');

  await migrateTestDatabase(db);

  const { collectionRepo: collections } = await import('../../src/database/repositories/collectionRepo');
  const { listRepo: lists } = await import('../../src/database/repositories/listRepo');
  const { itemRepo: items } = await import('../../src/database/repositories/itemRepo');
  return { collections, lists, items };
}

async function seedTwoLists(b: Backend) {
  const a = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
  const b2 = await b.lists.create({ name: 'B', color: '#34D399', icon: 'gift-outline', collection_id: null });
  const a1 = await b.items.create({ list_id: a.id, name: 'a1', checked: 0, note: null, position: 0, pictures: null });
  const a2 = await b.items.create({ list_id: a.id, name: 'a2', checked: 0, note: null, position: 1, pictures: null });
  const a3 = await b.items.create({ list_id: a.id, name: 'a3', checked: 0, note: null, position: 2, pictures: null });
  const ba1 = await b.items.create({ list_id: b2.id, name: 'ba1', checked: 0, note: null, position: 0, pictures: null });
  return { a, b2, a1, a2, a3, ba1 };
}

describe('itemRepo.updated_at', () => {
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
  });

  it('stamps updated_at on create', async () => {
    const before = dbTimestamp();
    const list = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const item = await b.items.create({ list_id: list.id, name: 'x', checked: 0, note: null, position: 0, pictures: null });
    const after = dbTimestamp();
    expectStamped(item.updated_at, before, after);
  });

  it('returns the stored row with its SQLite timestamps', async () => {
    const list = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const item = await b.items.create({ list_id: list.id, name: 'x', checked: 0, note: null, position: 0, pictures: null });
    const stored = await b.items.get(item.id);

    expect(item.created_at).toBe(stored?.created_at);
    expect(item.updated_at).toBe(stored?.updated_at);
    expect(item).toEqual(stored);
  });

  it('stamps updated_at on update, toggle, reorder and setAllChecked without touching created_at', async () => {
    const createdBefore = dbTimestamp();
    const list = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const a1 = await b.items.create({ list_id: list.id, name: 'a1', checked: 0, note: null, position: 0, pictures: null });
    const a2 = await b.items.create({ list_id: list.id, name: 'a2', checked: 0, note: null, position: 1, pictures: null });
    const createdAfter = dbTimestamp();

    const db = openDatabaseSync('Listly.db') as unknown as DatabaseHandle;
    await db.runAsync("UPDATE items SET created_at = '2020-01-01 00:00:00' WHERE id = ?", a1.id);

    const updatedBefore = dbTimestamp();
    await b.items.update(a1.id, { name: 'renamed' });
    await b.items.toggle(a1.id);
    await b.items.reorder(list.id, [a2.id, a1.id]);
    await b.items.setAllChecked(list.id, true);
    const updatedAfter = dbTimestamp();

    const items = await b.items.listByList(list.id);
    const first = items.find(i => i.id === a1.id);
    const second = items.find(i => i.id === a2.id);
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expectStamped(first!.updated_at, updatedBefore, updatedAfter);
    expectStamped(second!.updated_at, updatedBefore, updatedAfter);
    expect(first!.created_at).toBe('2020-01-01 00:00:00');
    expectStamped(second!.created_at, createdBefore, createdAfter);
  });
});

describe('itemRepo.setAllChecked', () => {
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
  });

  it('checks all items of the target list leaving other lists untouched', async () => {
    const { a, b2, a1, ba1 } = await seedTwoLists(b);
    await b.items.toggle(a1.id);

    await b.items.setAllChecked(a.id, true);

    const itemsA = await b.items.listByList(a.id);
    expect(itemsA.map(i => i.checked)).toEqual([1, 1, 1]);
    const itemsB = await b.items.listByList(b2.id);
    expect(itemsB.map(i => i.checked)).toEqual([ba1.checked]);
  });

  it('unchecks all items of the target list', async () => {
    const { a, a1, a2, a3 } = await seedTwoLists(b);
    await b.items.setAllChecked(a.id, true);
    await b.items.toggle(a1.id);

    await b.items.setAllChecked(a.id, false);

    const itemsA = await b.items.listByList(a.id);
    expect(itemsA.map(i => i.checked)).toEqual([0, 0, 0]);
    expect(itemsA.map(i => i.id)).toEqual([a1.id, a2.id, a3.id]);
  });
});

describe('itemRepo.deleteCompleted', () => {
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
  });

  it('deletes only completed items of the target list', async () => {
    const { a, b2, a1, a2, a3, ba1 } = await seedTwoLists(b);
    await b.items.toggle(a1.id);
    await b.items.toggle(a3.id);
    await b.items.toggle(ba1.id);

    await b.items.deleteCompleted(a.id);

    const itemsA = await b.items.listByList(a.id);
    expect(itemsA.map(i => i.id)).toEqual([a2.id]);
    const itemsB = await b.items.listByList(b2.id);
    expect(itemsB.map(i => i.id)).toEqual([ba1.id]);
  });

  it('keeps the list and no-op when nothing is completed', async () => {
    const { a, a1, a2, a3 } = await seedTwoLists(b);

    await b.items.deleteCompleted(a.id);

    const itemsA = await b.items.listByList(a.id);
    expect(itemsA.map(i => i.id)).toEqual([a1.id, a2.id, a3.id]);
  });
});

describe('itemRepo.duplicateItems', () => {
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
  });

  it('appends full-fidelity copies to the target in source position order', async () => {
    const a = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const target = await b.lists.create({ name: 'B', color: '#34D399', icon: 'gift-outline', collection_id: null });
    await b.items.create({
      list_id: target.id,
      name: 'existing',
      checked: 1,
      note: 'keep',
      position: 0,
      pictures: '["photo-existing.jpg"]',
    });
    await b.items.create({ list_id: a.id, name: 'a1', checked: 1, note: 'note-1', position: 0, pictures: '["p1.jpg"]' });
    await b.items.create({ list_id: a.id, name: 'a2', checked: 0, note: null, position: 1, pictures: null });
    await b.items.create({ list_id: a.id, name: 'a3', checked: 0, note: 'note-3', position: 2, pictures: null });

    const duplicatedBefore = dbTimestamp();
    await b.items.duplicateItems(a.id, target.id);
    const duplicatedAfter = dbTimestamp();

    const copies = await b.items.listByList(target.id);
    expect(copies.map(i => i.name)).toEqual(['existing', 'a1', 'a2', 'a3']);
    expect(copies.map(i => i.position)).toEqual([0, 1, 2, 3]);
    expect(copies.slice(1).map(i => i.checked)).toEqual([1, 0, 0]);
    expect(copies.slice(1).map(i => i.note)).toEqual(['note-1', null, 'note-3']);
    expect(copies[1].pictures).toBe('["p1.jpg"]');
    expectStamped(copies[1].created_at, duplicatedBefore, duplicatedAfter);
    expectStamped(copies[1].updated_at, duplicatedBefore, duplicatedAfter);
    expect(copies.map(i => i.id)).not.toContain(0);
  });

  it('leaves the source list untouched', async () => {
    const { a, a1, a2, a3, b2 } = await seedTwoLists(b);

    await b.items.duplicateItems(a.id, b2.id);

    const source = await b.items.listByList(a.id);
    expect(source.map(i => i.id)).toEqual([a1.id, a2.id, a3.id]);
  });

  it('copies into an empty target starting at position 0', async () => {
    const a = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const empty = await b.lists.create({ name: 'Empty', color: '#34D399', icon: 'gift-outline', collection_id: null });
    await b.items.create({ list_id: a.id, name: 'a1', checked: 1, note: null, position: 0, pictures: null });
    await b.items.create({ list_id: a.id, name: 'a2', checked: 0, note: null, position: 1, pictures: null });

    await b.items.duplicateItems(a.id, empty.id);

    const copies = await b.items.listByList(empty.id);
    expect(copies.map(i => i.name)).toEqual(['a1', 'a2']);
    expect(copies.map(i => i.position)).toEqual([0, 1]);
  });

  it('skips source items whose name already exists in the target (case-insensitive)', async () => {
    const a = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const target = await b.lists.create({ name: 'B', color: '#34D399', icon: 'gift-outline', collection_id: null });
    const existing = await b.items.create({
      list_id: target.id,
      name: 'A1',
      checked: 1,
      note: 'own-note',
      position: 0,
      pictures: '["own.jpg"]',
    });
    await b.items.create({ list_id: a.id, name: 'a1', checked: 0, note: 'source-note', position: 0, pictures: '["p1.jpg"]' });
    await b.items.create({ list_id: a.id, name: 'a2', checked: 0, note: null, position: 1, pictures: null });
    await b.items.create({ list_id: a.id, name: 'a3', checked: 0, note: 'note-3', position: 2, pictures: null });

    await b.items.duplicateItems(a.id, target.id);

    const copies = await b.items.listByList(target.id);
    expect(copies.map(i => i.name)).toEqual(['A1', 'a2', 'a3']);
    expect(copies.map(i => i.position)).toEqual([0, 1, 2]);
    const original = copies.find(i => i.id === existing.id);
    expect(original).toMatchObject({ checked: 1, note: 'own-note', pictures: '["own.jpg"]' });
    expect(copies.slice(1).map(i => i.note)).toEqual([null, 'note-3']);
    const source = await b.items.listByList(a.id);
    expect(source.map(i => i.name)).toEqual(['a1', 'a2', 'a3']);
  });

  it('does not duplicate repeats inside the source batch', async () => {
    const a = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const target = await b.lists.create({ name: 'B', color: '#34D399', icon: 'gift-outline', collection_id: null });
    await b.items.create({ list_id: a.id, name: 'dup', checked: 0, note: null, position: 0, pictures: null });
    await b.items.create({ list_id: a.id, name: 'dup', checked: 0, note: null, position: 1, pictures: null });
    await b.items.create({ list_id: a.id, name: 'a2', checked: 0, note: null, position: 2, pictures: null });

    await b.items.duplicateItems(a.id, target.id);

    const copies = await b.items.listByList(target.id);
    expect(copies.map(i => i.name)).toEqual(['dup', 'a2']);
    expect(copies.map(i => i.position)).toEqual([0, 1]);
  });

  it('rolls back and rejects when the target list does not exist', async () => {
    const { a, a1, a2, a3 } = await seedTwoLists(b);

    await expect(b.items.duplicateItems(a.id, 99999)).rejects.toThrow();

    const source = await b.items.listByList(a.id);
    expect(source.map(i => i.id)).toEqual([a1.id, a2.id, a3.id]);
  });
});

describe('itemRepo.mergeInto', () => {
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
  });

  it('appends full-fidelity copies to the target in source order and deletes the source list', async () => {
    const a = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const target = await b.lists.create({ name: 'B', color: '#34D399', icon: 'gift-outline', collection_id: null });
    const existing = await b.items.create({
      list_id: target.id,
      name: 'existing',
      checked: 1,
      note: 'keep',
      position: 0,
      pictures: '["photo-existing.jpg"]',
    });
    await b.items.create({ list_id: a.id, name: 'a1', checked: 1, note: 'note-1', position: 0, pictures: '["file:///item_photo_1700000000001_1.jpg"]' });
    await b.items.create({ list_id: a.id, name: 'a2', checked: 0, note: null, position: 1, pictures: null });
    await b.items.create({ list_id: a.id, name: 'a3', checked: 0, note: 'note-3', position: 2, pictures: null });

    await b.items.mergeInto(a.id, target.id);

    const merged = await b.items.listByList(target.id);
    expect(merged.map(i => i.name)).toEqual(['existing', 'a1', 'a2', 'a3']);
    expect(merged.map(i => i.position)).toEqual([0, 1, 2, 3]);
    expect(merged.slice(1).map(i => i.checked)).toEqual([1, 0, 0]);
    expect(merged.slice(1).map(i => i.note)).toEqual(['note-1', null, 'note-3']);
    expect(merged[1].pictures).toBe('["file:///item_photo_1700000000001_1.jpg"]');
    expect(merged.map(i => i.id)).not.toContain(0);
    expect(merged[0].id).toBe(existing.id);
    expect(await b.lists.get(a.id)).toBeNull();
    expect(await b.items.listByList(a.id)).toEqual([]);
  });

  it('skips source items whose name already exists in the target and never touches the matching target item', async () => {
    const a = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const target = await b.lists.create({ name: 'B', color: '#34D399', icon: 'gift-outline', collection_id: null });
    const existing = await b.items.create({
      list_id: target.id,
      name: 'A1',
      checked: 1,
      note: 'own-note',
      position: 0,
      pictures: '["own.jpg"]',
    });
    await b.items.create({ list_id: a.id, name: 'a1', checked: 0, note: 'source-note', position: 0, pictures: null });
    await b.items.create({ list_id: a.id, name: 'a2', checked: 0, note: null, position: 1, pictures: null });
    await b.items.create({ list_id: a.id, name: 'a3', checked: 0, note: 'note-3', position: 2, pictures: null });

    await b.items.mergeInto(a.id, target.id);

    const merged = await b.items.listByList(target.id);
    expect(merged.map(i => i.name)).toEqual(['A1', 'a2', 'a3']);
    const original = merged.find(i => i.id === existing.id);
    expect(original).toMatchObject({ checked: 1, note: 'own-note', pictures: '["own.jpg"]' });
    expect(await b.lists.get(a.id)).toBeNull();
    expect(await b.items.listByList(a.id)).toEqual([]);
  });

  it('shares merged photos and deletes only the files no row references', async () => {
    const photosMod = await import('../../src/utils/itemPhotos');
    const deleteItemPhotos = photosMod.deleteItemPhotos as ReturnType<typeof vi.fn>;
    deleteItemPhotos.mockClear();
    const a = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const target = await b.lists.create({ name: 'B', color: '#34D399', icon: 'gift-outline', collection_id: null });
    const existing = await b.items.create({ list_id: target.id, name: 'dup', checked: 1, note: null, position: 0, pictures: '["file:///item_photo_1700000000004_1.jpg"]' });
    await b.items.create({ list_id: a.id, name: 'unique', checked: 0, note: null, position: 0, pictures: '["file:///item_photo_1700000000002_1.jpg"]' });
    await b.items.create({ list_id: a.id, name: 'dup', checked: 0, note: null, position: 1, pictures: '["file:///item_photo_1700000000003_1.jpg"]' });

    await b.items.mergeInto(a.id, target.id);

    const merged = await b.items.listByList(target.id);
    const unique = merged.find(i => i.name === 'unique');
    expect(unique?.pictures).toBe('["file:///item_photo_1700000000002_1.jpg"]');
    expect(merged.find(i => i.id === existing.id)?.pictures).toBe('["file:///item_photo_1700000000004_1.jpg"]');

    // keep is still referenced by the merged copy; only skip is free.
    expect(deleteItemPhotos).toHaveBeenCalledTimes(1);
    const deleted = (deleteItemPhotos.mock.calls as string[][]).flat(2).sort();
    expect(deleted).toEqual(['file:///item_photo_1700000000003_1.jpg']);
  });

  it('shares item photos when copying items into another list', async () => {
    const a = await b.lists.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const target = await b.lists.create({ name: 'B', color: '#34D399', icon: 'gift-outline', collection_id: null });
    await b.items.create({ list_id: a.id, name: 'a1', checked: 0, note: null, position: 0, pictures: '["file:///item_photo_1700000000005_1.jpg"]' });

    await b.items.duplicateItems(a.id, target.id);

    const copies = await b.items.listByList(target.id);
    expect(copies[0].pictures).toBe('["file:///item_photo_1700000000005_1.jpg"]');
    const source = await b.items.listByList(a.id);
    expect(source[0].pictures).toBe('["file:///item_photo_1700000000005_1.jpg"]');
  });

  it('rejects a self-merge', async () => {
    const { a } = await seedTwoLists(b);
    await expect(b.items.mergeInto(a.id, a.id)).rejects.toThrow();
  });

  it('rolls back and rejects when the target list does not exist', async () => {
    const { a, a1, a2, a3 } = await seedTwoLists(b);

    await expect(b.items.mergeInto(a.id, 99999)).rejects.toThrow();

    expect(await b.lists.get(a.id)).not.toBeNull();
    const source = await b.items.listByList(a.id);
    expect(source.map(i => i.id)).toEqual([a1.id, a2.id, a3.id]);
  });

  it('deletes an empty source list without touching the target', async () => {
    const empty = await b.lists.create({ name: 'Empty', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const target = await b.lists.create({ name: 'B', color: '#34D399', icon: 'gift-outline', collection_id: null });
    await b.items.create({ list_id: target.id, name: 'existing', checked: 0, note: null, position: 0, pictures: null });

    await b.items.mergeInto(empty.id, target.id);

    expect(await b.lists.get(empty.id)).toBeNull();
    const targetItems = await b.items.listByList(target.id);
    expect(targetItems.map(i => i.name)).toEqual(['existing']);
  });
});

describe('itemRepo numeric fields', () => {
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
  });

  it('stores amount/quantity on create and defaults them when omitted', async () => {
    const list = await b.lists.create({ name: 'N', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const withValues = await b.items.create({
      list_id: list.id,
      name: 'Milk',
      checked: 0,
      note: null,
      position: 0,
      pictures: null,
      amount_minor: 199,
      quantity: 3,
    });
    const plain = await b.items.create({ list_id: list.id, name: 'Eggs', checked: 0, note: null, position: 1, pictures: null });

    expect(withValues.amount_minor).toBe(199);
    expect(withValues.quantity).toBe(3);
    expect(plain.amount_minor).toBeNull();
    expect(plain.quantity).toBe(0);
  });

  it('updates the numeric fields', async () => {
    const list = await b.lists.create({ name: 'N', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const item = await b.items.create({ list_id: list.id, name: 'Milk', checked: 0, note: null, position: 0, pictures: null });

    await b.items.update(item.id, { amount_minor: 250, quantity: 4 });

    const updated = await b.items.get(item.id);
    expect(updated?.amount_minor).toBe(250);
    expect(updated?.quantity).toBe(4);
  });

  it('carries numeric fields when copying items into another list', async () => {
    const source = await b.lists.create({ name: 'S', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const target = await b.lists.create({ name: 'T', color: '#34D399', icon: 'gift-outline', collection_id: null });
    await b.items.create({ list_id: source.id, name: 'Milk', checked: 0, note: null, position: 0, pictures: null, amount_minor: 499, quantity: 2 });

    await b.items.duplicateItems(source.id, target.id);

    const copies = await b.items.listByList(target.id);
    expect(copies[0].amount_minor).toBe(499);
    expect(copies[0].quantity).toBe(2);
  });
});

describe('itemRepo photo cleanup', () => {
  const PHOTO = 'file:///item_photo_1700000000000_1.jpg';
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(() => {
    photoMocks.deleteItemPhotos.mockClear();
  });

  it('deletes the photos only once the deletion committed', async () => {
    b = await createBackend();
    const { a1 } = await seedTwoLists(b);
    await b.items.update(a1.id, { pictures: JSON.stringify([PHOTO]) });

    let remaining: unknown = 'not queried';
    photoMocks.deleteItemPhotos.mockImplementationOnce(async () => {
      remaining = await b.items.get(a1.id);
    });

    await b.items.delete(a1.id);

    expect(remaining).toBeNull();
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([PHOTO]);
  });

  it('keeps a shared photo until the last owner is deleted', async () => {
    b = await createBackend();
    const { a } = await seedTwoLists(b);
    const first = await b.items.create({ list_id: a.id, name: 'first', checked: 0, note: null, position: 9, pictures: JSON.stringify([PHOTO]) });
    const second = await b.items.create({ list_id: a.id, name: 'second', checked: 0, note: null, position: 10, pictures: JSON.stringify([PHOTO]) });

    await b.items.delete(first.id);
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();

    await b.items.delete(second.id);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([PHOTO]);
  });

  it('waits for the commit when clearing completed items', async () => {
    b = await createBackend();
    const { a } = await seedTwoLists(b);
    const done = await b.items.create({ list_id: a.id, name: 'done', checked: 1, note: null, position: 9, pictures: JSON.stringify([PHOTO]) });

    let remaining: unknown = 'not queried';
    photoMocks.deleteItemPhotos.mockImplementationOnce(async () => {
      remaining = await b.items.get(done.id);
    });

    await b.items.deleteCompleted(a.id);

    expect(remaining).toBeNull();
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([PHOTO]);
  });

  it('keeps the photo files when the write rolls back', async () => {
    b = await createBackend();
    const { a, a1 } = await seedTwoLists(b);
    await b.items.update(a1.id, { pictures: JSON.stringify([PHOTO]) });

    // Inserting the copies into a list that does not exist fails the foreign key
    // inside the transaction, so nothing should be deleted.
    await expect(b.items.mergeInto(a.id, 999_999)).rejects.toThrow();

    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
    expect(await b.items.get(a1.id)).not.toBeNull();
  });
});

describe('itemRepo.searchNames', () => {
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
  });

  it('returns only list_id and name, ordered by list and position', async () => {
    const { a, b2 } = await seedTwoLists(b);
    await b.items.create({
      list_id: a.id,
      name: 'with photo',
      checked: 0,
      note: null,
      position: 3,
      pictures: 'data:image/png;base64,AAA',
    });

    const rows = await b.items.searchNames();

    expect(rows).toEqual([
      { list_id: a.id, name: 'a1' },
      { list_id: a.id, name: 'a2' },
      { list_id: a.id, name: 'a3' },
      { list_id: a.id, name: 'with photo' },
      { list_id: b2.id, name: 'ba1' },
    ]);
    expect(rows[0]).not.toHaveProperty('pictures');
  });
});

describe('itemRepo.create position', () => {
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
  });

  it('appends after the maximum per list when the position is omitted', async () => {
    const firstList = await b.lists.create({
      name: 'A',
      color: '#22D3EE',
      icon: 'cart-outline',
      collection_id: null,
    });
    const secondList = await b.lists.create({
      name: 'B',
      color: '#34D399',
      icon: 'gift-outline',
      collection_id: null,
    });

    const a1 = await b.items.create({ list_id: firstList.id, name: 'a1', checked: 0, note: null, pictures: null });
    const a2 = await b.items.create({ list_id: firstList.id, name: 'a2', checked: 0, note: null, pictures: null });
    const b1 = await b.items.create({ list_id: secondList.id, name: 'b1', checked: 0, note: null, pictures: null });

    expect([a1.position, a2.position, b1.position]).toEqual([0, 1, 0]);

    await b.items.delete(a2.id);
    const a3 = await b.items.create({ list_id: firstList.id, name: 'a3', checked: 0, note: null, pictures: null });
    expect(a3.position).toBe(1);

    const explicit = await b.items.create({
      list_id: firstList.id,
      name: 'a4',
      checked: 0,
      note: null,
      pictures: null,
      position: 7,
    });
    expect(explicit.position).toBe(7);
  });
});

describe('itemRepo.removePhotos', () => {
  let b: Backend;
  const P1 = 'file:///data/user/0/com.listly.app/files/item_photo_1_1.jpg';
  const P2 = 'file:///data/user/0/com.listly.app/files/item_photo_2_2.jpg';
  const MISSING = 'file:///data/user/0/com.listly.app/files/item_photo_9_9.jpg';

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
    photoMocks.deleteItemPhotos.mockClear();
  });

  async function seedPhotoItem(pictures: string[], note: string | null = 'keep me') {
    const list = await b.lists.create({ name: 'Photos', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const item = await b.items.create({
      list_id: list.id,
      name: 'With photos',
      checked: 0,
      note,
      pictures: JSON.stringify(pictures),
      position: 0,
    });
    return { list, item };
  }

  it('removes only the selected photo and keeps the rest of the row', async () => {
    const { item } = await seedPhotoItem([P1, P2]);

    const result = await b.items.removePhotos([P1]);
    const stored = await b.items.get(item.id);

    expect(result).toEqual({ refsRemoved: 1, filesReleased: 1 });
    expect(JSON.parse(stored?.pictures ?? '[]')).toEqual([P2]);
    expect(stored?.note).toBe('keep me');
    expect(stored?.position).toBe(0);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([P1]);
  });

  it('clears the column when the last photo goes', async () => {
    const { item } = await seedPhotoItem([P1]);

    await b.items.removePhotos([P1]);

    expect((await b.items.get(item.id))?.pictures).toBeNull();
  });

  it('removes a reference whose file is already gone', async () => {
    const { item } = await seedPhotoItem([MISSING]);

    const result = await b.items.removePhotos([MISSING]);

    expect(result.refsRemoved).toBe(1);
    expect((await b.items.get(item.id))?.pictures).toBeNull();
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([MISSING]);
  });

  it('removes the URI from every item that references it', async () => {
    const { list, item } = await seedPhotoItem([P1, P2]);
    const second = await b.items.create({
      list_id: list.id,
      name: 'Also has it',
      checked: 0,
      note: null,
      pictures: JSON.stringify([P1]),
      position: 1,
    });

    const result = await b.items.removePhotos([P1]);

    expect(result.refsRemoved).toBe(2);
    expect(JSON.parse((await b.items.get(item.id))?.pictures ?? '[]')).toEqual([P2]);
    expect((await b.items.get(second.id))?.pictures).toBeNull();
  });

  it('stamps updated_at on the affected item', async () => {
    const { item } = await seedPhotoItem([P1, P2]);
    const before = dbTimestamp();

    await b.items.removePhotos([P1]);

    const after = dbTimestamp();
    expectStamped((await b.items.get(item.id))!.updated_at, before, after);
    expect((await b.items.get(item.id))?.created_at).toBe(item.created_at);
  });

  it('ignores an empty selection', async () => {
    const { item } = await seedPhotoItem([P1]);

    const result = await b.items.removePhotos([]);

    expect(result).toEqual({ refsRemoved: 0, filesReleased: 0 });
    expect(JSON.parse((await b.items.get(item.id))?.pictures ?? '[]')).toEqual([P1]);
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
  });
});

describe('itemRepo.removePhotoRefs', () => {
  const PHOTO = 'file:///item_photo_1700000000000_1.jpg';
  const OTHER = 'file:///item_photo_1700000000001_2.jpg';
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
    photoMocks.deleteItemPhotos.mockClear();
  });

  async function seed(pictures: string[]) {
    const list = await b.lists.create({ name: 'Photos', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const item = await b.items.create({
      list_id: list.id,
      name: 'Photo item',
      checked: 0,
      note: null,
      pictures: JSON.stringify(pictures),
      position: 0,
    });
    return { list, item };
  }

  it('removes one reference and keeps the shared file for the other item', async () => {
    const { list, item } = await seed([PHOTO]);
    const second = await b.items.create({
      list_id: list.id,
      name: 'Second',
      checked: 0,
      note: null,
      pictures: JSON.stringify([PHOTO, OTHER]),
      position: 1,
    });

    const result = await b.items.removePhotoRefs([{ itemId: item.id, uri: PHOTO }]);

    expect(result).toEqual({ refsRemoved: 1, filesReleased: 0 });
    expect((await b.items.get(item.id))?.pictures).toBeNull();
    expect(JSON.parse((await b.items.get(second.id))?.pictures ?? '[]')).toEqual([PHOTO, OTHER]);
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
  });

  it('counts only the references the item actually had', async () => {
    const { item } = await seed([PHOTO]);

    const result = await b.items.removePhotoRefs([
      { itemId: item.id, uri: PHOTO },
      { itemId: item.id, uri: OTHER },
    ]);

    expect(result).toEqual({ refsRemoved: 1, filesReleased: 1 });
    expect((await b.items.get(item.id))?.pictures).toBeNull();
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([PHOTO]);
  });

  it('deletes the file when the last reference goes', async () => {
    const { list, item } = await seed([PHOTO]);
    const second = await b.items.create({
      list_id: list.id,
      name: 'Second',
      checked: 0,
      note: null,
      pictures: JSON.stringify([PHOTO, OTHER]),
      position: 1,
    });

    await b.items.removePhotoRefs([{ itemId: item.id, uri: PHOTO }]);
    const result = await b.items.removePhotoRefs([{ itemId: second.id, uri: PHOTO }]);

    expect(result).toEqual({ refsRemoved: 1, filesReleased: 1 });
    expect(JSON.parse((await b.items.get(second.id))?.pictures ?? '[]')).toEqual([OTHER]);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([PHOTO]);
  });

  it('ignores an unknown item or URI', async () => {
    const { item } = await seed([PHOTO]);

    const result = await b.items.removePhotoRefs([{ itemId: 99_999, uri: PHOTO }]);

    expect(result).toEqual({ refsRemoved: 0, filesReleased: 0 });
    expect((await b.items.get(item.id))?.pictures).toBe(JSON.stringify([PHOTO]));
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
  });
});

describe('itemRepo.replacePhotoUris', () => {
  const OLD = 'file:///item_photo_1700000000002_3.jpg';
  const OLD_2 = 'file:///item_photo_1700000000003_4.jpg';
  const CANONICAL = `file:///item_photo_${'a'.repeat(64)}.jpg`;
  let b: Backend;

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    b = await createBackend();
    photoMocks.deleteItemPhotos.mockClear();
  });

  it('repoints every reference and deletes the replaced file', async () => {
    const list = await b.lists.create({ name: 'Photos', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const first = await b.items.create({ list_id: list.id, name: 'a', checked: 0, note: null, pictures: JSON.stringify([OLD]), position: 0 });
    const second = await b.items.create({ list_id: list.id, name: 'b', checked: 0, note: null, pictures: JSON.stringify([OLD]), position: 1 });

    const result = await b.items.replacePhotoUris(new Map([[OLD, CANONICAL]]));

    expect(result).toEqual({ refsUpdated: 2, filesReleased: 1 });
    expect(JSON.parse((await b.items.get(first.id))?.pictures ?? '[]')).toEqual([CANONICAL]);
    expect(JSON.parse((await b.items.get(second.id))?.pictures ?? '[]')).toEqual([CANONICAL]);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([OLD]);
  });

  it('dedupes the same canonical URI inside one item', async () => {
    const list = await b.lists.create({ name: 'Photos', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const item = await b.items.create({ list_id: list.id, name: 'a', checked: 0, note: null, pictures: JSON.stringify([OLD, OLD_2]), position: 0 });

    await b.items.replacePhotoUris(new Map([[OLD, CANONICAL], [OLD_2, CANONICAL]]));

    expect(JSON.parse((await b.items.get(item.id))?.pictures ?? '[]')).toEqual([CANONICAL]);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith(expect.arrayContaining([OLD, OLD_2]));
  });

  it('does not stamp updated_at for a background merge', async () => {
    const list = await b.lists.create({ name: 'Photos', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const item = await b.items.create({ list_id: list.id, name: 'a', checked: 0, note: null, pictures: JSON.stringify([OLD]), position: 0 });
    const db = openDatabaseSync('Listly.db') as unknown as DatabaseHandle;
    await db.runAsync(
      "UPDATE items SET updated_at = '2020-01-01 00:00:00' WHERE id = ?",
      item.id,
    );

    await b.items.replacePhotoUris(new Map([[OLD, CANONICAL]]));

    expect((await b.items.get(item.id))?.updated_at).toBe('2020-01-01 00:00:00');
  });
});
