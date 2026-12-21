import { beforeAll, describe, expect, it, vi } from 'vitest';
import { and, eq } from 'drizzle-orm';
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
  const { getDrizzle } = await import('../../src/database/drizzle/engine');
  const { listRepo } = await import('../../src/database/repositories/listRepo');
  const { itemRepo } = await import('../../src/database/repositories/itemRepo');
  const shared = await import('../../src/database/repositories/shared');
  const photoReferences = await import('../../src/database/repositories/photoReferences');
  const schema = await import('../../src/database/drizzle/schema');
  return { drizzle: await getDrizzle(), listRepo, itemRepo, shared, photoReferences, schema };
}

describe('repository helpers', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  it('nameExists matches case-insensitively and reports missing names', async () => {
    const { drizzle, listRepo, shared, schema } = await setup();
    await listRepo.create({ name: 'Deuda', color: '#22D3EE', icon: 'cart-outline' });

    await expect(
      shared.nameExists(drizzle, schema.lists, schema.lists.name, schema.lists.id, 'deuda'),
    ).resolves.toBe(true);
    await expect(
      shared.nameExists(drizzle, schema.lists, schema.lists.name, schema.lists.id, 'missing'),
    ).resolves.toBe(false);
  });

  it('nameExists excludes the edited row and supports extra conditions', async () => {
    const { drizzle, listRepo, itemRepo, shared, schema } = await setup();
    const a = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    const b = await listRepo.create({ name: 'B', color: '#34D399', icon: 'gift-outline' });
    await itemRepo.create({
      list_id: a.id,
      name: 'Milk',
      checked: 0,
      note: null,
      pictures: null,
      position: 0,
    });

    await expect(
      shared.nameExists(drizzle, schema.lists, schema.lists.name, schema.lists.id, 'A', { excludeId: a.id }),
    ).resolves.toBe(false);
    await expect(
      shared.nameExists(drizzle, schema.lists, schema.lists.name, schema.lists.id, 'A', { excludeId: b.id }),
    ).resolves.toBe(true);
    await expect(
      shared.nameExists(drizzle, schema.items, schema.items.name, schema.items.id, 'milk', {
        where: [eq(schema.items.list_id, a.id)],
      }),
    ).resolves.toBe(true);
    await expect(
      shared.nameExists(drizzle, schema.items, schema.items.name, schema.items.id, 'milk', {
        where: [eq(schema.items.list_id, b.id)],
      }),
    ).resolves.toBe(false);
  });

  it('deleteItemsWithPhotos deletes matching items and returns their pictures', async () => {
    const { drizzle, listRepo, itemRepo, photoReferences, schema } = await setup();
    const list = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    const withPhoto = await itemRepo.create({
      list_id: list.id,
      name: 'Photo',
      checked: 0,
      note: null,
      pictures: '["file:///a.jpg"]',
      position: 0,
    });
    const withoutPhoto = await itemRepo.create({
      list_id: list.id,
      name: 'Plain',
      checked: 0,
      note: null,
      pictures: null,
      position: 1,
    });

    const removed = await photoReferences.deleteItemsWithPhotos(
      drizzle,
      eq(schema.items.id, withPhoto.id),
    );

    expect(removed).toEqual([{ pictures: '["file:///a.jpg"]' }]);
    await expect(itemRepo.get(withPhoto.id)).resolves.toBeNull();
    await expect(itemRepo.get(withoutPhoto.id)).resolves.toMatchObject({ name: 'Plain' });
  });

  it('deleteItemsWithPhotos honors composite conditions and returns empty when none match', async () => {
    const { drizzle, listRepo, itemRepo, photoReferences, schema } = await setup();
    const a = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    const b = await listRepo.create({ name: 'B', color: '#34D399', icon: 'gift-outline' });
    const done = await itemRepo.create({
      list_id: a.id,
      name: 'Done',
      checked: 1,
      note: null,
      pictures: '["file:///done.jpg"]',
      position: 0,
    });
    const open = await itemRepo.create({
      list_id: a.id,
      name: 'Open',
      checked: 0,
      note: null,
      pictures: '["file:///open.jpg"]',
      position: 1,
    });
    const otherDone = await itemRepo.create({
      list_id: b.id,
      name: 'Other',
      checked: 1,
      note: null,
      pictures: '["file:///other.jpg"]',
      position: 0,
    });

    const where = and(eq(schema.items.list_id, a.id), eq(schema.items.checked, 1));
    const removed = await photoReferences.deleteItemsWithPhotos(drizzle, where);

    expect(removed).toEqual([{ pictures: '["file:///done.jpg"]' }]);
    await expect(itemRepo.get(done.id)).resolves.toBeNull();
    await expect(itemRepo.get(open.id)).resolves.toMatchObject({ name: 'Open' });
    await expect(itemRepo.get(otherDone.id)).resolves.toMatchObject({ name: 'Other' });
    await expect(photoReferences.deleteItemsWithPhotos(drizzle, where)).resolves.toEqual([]);
  });

  it('deleteListsWithPhotos deletes lists, returns nested pictures, and ignores empty ids', async () => {
    const { drizzle, listRepo, itemRepo, photoReferences } = await setup();
    const a = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    const b = await listRepo.create({ name: 'B', color: '#34D399', icon: 'gift-outline' });
    await itemRepo.create({
      list_id: a.id,
      name: 'One',
      checked: 0,
      note: null,
      pictures: '["file:///one.jpg"]',
      position: 0,
    });
    await itemRepo.create({
      list_id: b.id,
      name: 'Two',
      checked: 0,
      note: null,
      pictures: '["file:///two.jpg"]',
      position: 0,
    });

    await expect(photoReferences.deleteListsWithPhotos(drizzle, [])).resolves.toEqual([]);
    await expect(listRepo.get(b.id)).resolves.toMatchObject({ name: 'B' });

    const removed = await photoReferences.deleteListsWithPhotos(drizzle, [a.id]);
    expect(removed).toEqual([{ pictures: '["file:///one.jpg"]' }]);
    await expect(listRepo.get(a.id)).resolves.toBeNull();
    await expect(itemRepo.listByList(a.id)).resolves.toEqual([]);
    await expect(listRepo.get(b.id)).resolves.toMatchObject({ name: 'B' });
  });

  it('updateWithTimestamp ignores an empty patch', async () => {
    const { drizzle, listRepo, shared, schema } = await setup();
    const list = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    await drizzle
      .update(schema.lists)
      .set({ updated_at: '2000-01-01 00:00:00' })
      .where(eq(schema.lists.id, list.id))
      .run();

    await shared.updateWithTimestamp(schema.lists, schema.lists.id, list.id, {});

    await expect(listRepo.get(list.id)).resolves.toMatchObject({
      name: 'A',
      updated_at: '2000-01-01 00:00:00',
    });
  });

  it('updateWithTimestamp applies defined fields and stamps updated_at', async () => {
    const { drizzle, listRepo, shared, schema } = await setup();
    const list = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    await drizzle
      .update(schema.lists)
      .set({ updated_at: '2000-01-01 00:00:00' })
      .where(eq(schema.lists.id, list.id))
      .run();

    await shared.updateWithTimestamp(schema.lists, schema.lists.id, list.id, {
      name: 'Renamed',
      color: undefined,
    });

    const updated = await listRepo.get(list.id);
    expect(updated?.name).toBe('Renamed');
    expect(updated?.color).toBe('#22D3EE');
    expect(updated?.updated_at).not.toBe('2000-01-01 00:00:00');
  });
});
