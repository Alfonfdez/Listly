import { beforeAll, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import type { DrizzleDb } from '../../src/database/drizzle/engine';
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
  const positions = await import('../../src/database/repositories/positions');
  const schema = await import('../../src/database/drizzle/schema');
  return { db, drizzle: await getDrizzle(), listRepo, itemRepo, positions, schema };
}

describe('repository positions', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  it('numbers positions per container and treats unknown containers as standalone', async () => {
    const { positions } = await setup();
    const result = positions.positionsPerContainer(
      [1, 2, 3, 4],
      new Map<number, number | null>([[1, 10], [2, 10], [3, null]]),
    );
    expect([...result.entries()]).toEqual([
      [1, 0],
      [2, 1],
      [3, 0],
      [4, 1],
    ]);
  });

  it('computes the next position for an empty or populated scope', async () => {
    const { drizzle, listRepo, itemRepo, positions, schema } = await setup();
    const { lists, items } = schema;
    const list = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    const empty = await listRepo.create({ name: 'B', color: '#34D399', icon: 'gift-outline' });
    await itemRepo.create({ list_id: list.id, name: 'one', checked: 0, note: null, pictures: null, position: 0 });
    await itemRepo.create({ list_id: list.id, name: 'two', checked: 0, note: null, pictures: null, position: 1 });

    await expect(positions.nextPosition(drizzle, items, items.position, eq(items.list_id, list.id))).resolves.toBe(2);
    await expect(positions.nextPosition(drizzle, items, items.position, eq(items.list_id, empty.id))).resolves.toBe(0);
    await expect(positions.nextPosition(drizzle, lists, lists.position)).resolves.toBe(2);
  });

  it('reorders positions sequentially inside one transaction', async () => {
    const { listRepo, itemRepo, positions, schema } = await setup();
    const { items } = schema;
    const list = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    const a = await itemRepo.create({ list_id: list.id, name: 'a', checked: 0, note: null, pictures: null, position: 0 });
    const b = await itemRepo.create({ list_id: list.id, name: 'b', checked: 0, note: null, pictures: null, position: 1 });
    const c = await itemRepo.create({ list_id: list.id, name: 'c', checked: 0, note: null, pictures: null, position: 2 });

    await positions.reorderPositions([c.id, a.id, b.id], (db, id, index) =>
      db.update(items).set({ position: index }).where(eq(items.id, id)).run());

    const rows = await itemRepo.listByList(list.id);
    expect(rows.map(row => row.name)).toEqual(['c', 'a', 'b']);
    expect(rows.map(row => row.position)).toEqual([0, 1, 2]);
  });

  it('reorders with an optional pin change and keeps the pin when null', async () => {
    const { db, listRepo, positions, schema } = await setup();
    const { lists } = schema;
    const a = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    const b = await listRepo.create({ name: 'B', color: '#34D399', icon: 'gift-outline' });

    const writePinned = async (d: DrizzleDb, id: number, pinned: 0 | 1) => {
      await d.update(lists).set({ pinned }).where(eq(lists.id, id)).run();
    };
    const writePosition = async (d: DrizzleDb, id: number, index: number) => {
      await d.update(lists).set({ position: index }).where(eq(lists.id, id)).run();
    };

    await positions.reorderWithPin([a.id, b.id], b.id, true, writePinned, writePosition);
    let rows = await db.getAllAsync<{ id: number; pinned: number; position: number }>(
      'SELECT id, pinned, position FROM lists ORDER BY id',
    );
    expect(rows).toEqual([
      { id: a.id, pinned: 0, position: 0 },
      { id: b.id, pinned: 1, position: 1 },
    ]);

    await positions.reorderWithPin([b.id, a.id], a.id, null, writePinned, writePosition);
    rows = await db.getAllAsync<{ id: number; pinned: number; position: number }>(
      'SELECT id, pinned, position FROM lists ORDER BY id',
    );
    expect(rows).toEqual([
      { id: a.id, pinned: 0, position: 1 },
      { id: b.id, pinned: 1, position: 0 },
    ]);
  });

  it('rolls back positions when an update fails mid-reorder', async () => {
    const { listRepo, itemRepo, positions, schema } = await setup();
    const { items } = schema;
    const list = await listRepo.create({ name: 'A', color: '#22D3EE', icon: 'cart-outline' });
    const a = await itemRepo.create({ list_id: list.id, name: 'a', checked: 0, note: null, pictures: null, position: 0 });
    const b = await itemRepo.create({ list_id: list.id, name: 'b', checked: 0, note: null, pictures: null, position: 1 });

    await expect(
      positions.reorderPositions([b.id, a.id], async (db, id, index) => {
        if (index === 1) throw new Error('boom');
        await db.update(items).set({ position: index }).where(eq(items.id, id)).run();
      }),
    ).rejects.toThrow('boom');

    const rows = await itemRepo.listByList(list.id);
    expect(rows.map(row => row.name)).toEqual(['a', 'b']);
    expect(rows.map(row => row.position)).toEqual([0, 1]);
  });
});
