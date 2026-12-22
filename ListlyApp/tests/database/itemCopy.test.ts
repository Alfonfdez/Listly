import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { DatabaseHandle } from '../../src/database/types';
import { initSqlJsOnce, openDatabaseSync, resetMockDatabase } from './sqliteMock';
import { migrateTestDatabase } from './migrateTestDatabase';

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

await import('expo-sqlite');

async function setup() {
  vi.resetModules();
  resetMockDatabase();
  const db = openDatabaseSync('Listly.db') as unknown as DatabaseHandle;
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await migrateTestDatabase(db);
  const { write } = await import('../../src/database/access');
  const { listRepo } = await import('../../src/database/repositories/listRepo');
  const { itemRepo } = await import('../../src/database/repositories/itemRepo');
  const itemCopy = await import('../../src/database/repositories/itemCopy');
  return { db, write, listRepo, itemRepo, itemCopy };
}

describe('itemCopy', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  it('maps item inserts with defaults and omits optional keys', async () => {
    const { itemCopy } = await setup();
    const values = itemCopy.itemInsertValues({ listId: 5, name: 'Milk', position: 3 });
    expect(values).toEqual({
      list_id: 5,
      name: 'Milk',
      checked: 0,
      note: null,
      position: 3,
      pictures: null,
      amount_minor: null,
      quantity: 0,
    });
    expect('id' in values).toBe(false);
    expect('created_at' in values).toBe(false);
    expect('updated_at' in values).toBe(false);
  });

  it('maps explicit insert values including id and timestamps', async () => {
    const { itemCopy } = await setup();
    const values = itemCopy.itemInsertValues({
      id: 9,
      listId: 5,
      name: 'Bread',
      checked: 1,
      note: 'note',
      pictures: '["file:///photo.jpg"]',
      position: 2,
      amountMinor: 1250,
      quantity: 3,
      createdAt: '2026-01-01 00:00:00',
      updatedAt: '2026-01-02 00:00:00',
    });
    expect(values).toEqual({
      id: 9,
      list_id: 5,
      name: 'Bread',
      checked: 1,
      note: 'note',
      pictures: '["file:///photo.jpg"]',
      position: 2,
      amount_minor: 1250,
      quantity: 3,
      created_at: '2026-01-01 00:00:00',
      updated_at: '2026-01-02 00:00:00',
    });
  });

  it('copies rows in order with fields preserved and skips case-insensitive duplicates', async () => {
    const { db, write, listRepo, itemRepo, itemCopy } = await setup();
    const source = await listRepo.create({ name: 'Source', color: '#22D3EE', icon: 'cart-outline' });
    const target = await listRepo.create({ name: 'Target', color: '#34D399', icon: 'gift-outline' });
    await itemRepo.create({ list_id: source.id, name: 'Milk', checked: 1, note: 'note', pictures: '["file:///photo.jpg"]', position: 0, amount_minor: 1250, quantity: 2 });
    await itemRepo.create({ list_id: source.id, name: 'Bread', checked: 0, note: null, pictures: null, position: 1 });
    await db.runAsync(
      'INSERT INTO items (list_id, name, checked, note, position, pictures, amount_minor, quantity) VALUES (?, ?, 0, NULL, ?, NULL, NULL, 0)',
      source.id,
      'milk',
      2,
    );
    await itemRepo.create({ list_id: target.id, name: 'BREAD', checked: 0, note: null, pictures: null, position: 0 });

    await write(db => itemCopy.copyItemsInto(db, source.id, target.id));

    const rows = await itemRepo.listByList(target.id);
    expect(rows.map(row => row.name)).toEqual(['BREAD', 'Milk']);
    const copied = rows[1];
    expect(copied).toMatchObject({
      list_id: target.id,
      checked: 1,
      note: 'note',
      pictures: '["file:///photo.jpg"]',
      position: 1,
      amount_minor: 1250,
      quantity: 2,
    });
    expect(copied.created_at).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    expect(copied.created_at).toBe(copied.updated_at);
  });

  it('refuses to copy from or into a locked list', async () => {
    const { db, write, listRepo, itemCopy } = await setup();
    const source = await listRepo.create({ name: 'Source', color: '#22D3EE', icon: 'cart-outline' });
    const target = await listRepo.create({ name: 'Target', color: '#34D399', icon: 'gift-outline' });
    const lock = async (listId: number) => {
      await db.runAsync(
        'INSERT INTO vaults (list_id, salt, kdf_iterations, kdf_digest, kdf_version, verifier, payload, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        listId,
        'salt',
        1,
        'sha512',
        1,
        'verifier',
        'payload',
        '2026-01-01 00:00:00',
      );
    };

    await lock(target.id);
    await expect(
      write(d => itemCopy.copyItemsInto(d, source.id, target.id)),
    ).rejects.toThrow('Cannot copy items from or into a locked list');

    const lockedSource = await listRepo.create({ name: 'Locked', color: '#22D3EE', icon: 'cart-outline' });
    const openTarget = await listRepo.create({ name: 'Open', color: '#34D399', icon: 'gift-outline' });
    await lock(lockedSource.id);
    await expect(
      write(d => itemCopy.copyItemsInto(d, lockedSource.id, openTarget.id)),
    ).rejects.toThrow('Cannot copy items from or into a locked list');
  });

  it('appends after existing target positions and handles an empty source', async () => {
    const { write, listRepo, itemRepo, itemCopy } = await setup();
    const source = await listRepo.create({ name: 'Source', color: '#22D3EE', icon: 'cart-outline' });
    const target = await listRepo.create({ name: 'Target', color: '#34D399', icon: 'gift-outline' });
    await itemRepo.create({ list_id: target.id, name: 'one', checked: 0, note: null, pictures: null, position: 0 });
    await itemRepo.create({ list_id: target.id, name: 'two', checked: 0, note: null, pictures: null, position: 1 });

    await write(db => itemCopy.copyItemsInto(db, source.id, target.id));
    expect((await itemRepo.listByList(target.id)).map(row => row.name)).toEqual(['one', 'two']);

    await itemRepo.create({ list_id: source.id, name: 'New', checked: 0, note: null, pictures: null, position: 0 });
    await write(db => itemCopy.copyItemsInto(db, source.id, target.id));

    const rows = await itemRepo.listByList(target.id);
    expect(rows.map(row => row.name)).toEqual(['one', 'two', 'New']);
    expect(rows.map(row => row.position)).toEqual([0, 1, 2]);
  });
});
