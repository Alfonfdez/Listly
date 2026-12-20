import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { DatabaseHandle } from '../../src/database/types';
import { initSqlJsOnce, openDatabaseSync, resetMockDatabase } from './sqliteMock';
import { migrateTestDatabase } from './migrateTestDatabase';
import { dbTimestamp } from '../../src/utils/formatters';

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

await import('expo-sqlite');

const P1 = 'file:///data/user/0/com.listly.app/files/item_photo_1_1.jpg';
const P2 = 'file:///data/user/0/com.listly.app/files/item_photo_2_2.jpg';
const P3 = 'file:///data/user/0/com.listly.app/files/item_photo_3_3.jpg';
const OLD_STAMP = '2000-01-01 00:00:00';

async function setup() {
  vi.resetModules();
  resetMockDatabase();
  const db = openDatabaseSync('Listly.db') as unknown as DatabaseHandle;
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await migrateTestDatabase(db);
  const { listRepo } = await import('../../src/database/repositories/listRepo');
  const { itemRepo } = await import('../../src/database/repositories/itemRepo');
  const rewrite = await import('../../src/database/repositories/photoRewrite');
  return { db, listRepo, itemRepo, rewrite };
}

type Backend = Awaited<ReturnType<typeof setup>>;

async function seedItem(b: Backend, pictures: string[], name: string) {
  const list = await b.listRepo.create({ name: 'Photos', color: '#22D3EE', icon: 'cart-outline' });
  const item = await b.itemRepo.create({
    list_id: list.id,
    name,
    checked: 0,
    note: null,
    pictures: JSON.stringify(pictures),
    position: 0,
  });
  await b.db.runAsync('UPDATE items SET updated_at = ? WHERE id = ?', OLD_STAMP, item.id);
  return item;
}

describe('rewriteItemPictures', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  it('rewrites matching rows and stamps updated_at only on changed rows', async () => {
    const b = await setup();
    const changed = await seedItem(b, [P1, P2], 'Changed');
    const untouched = await seedItem(b, [P1], 'Untouched');
    const before = dbTimestamp();

    const result = await b.rewrite.rewriteItemPictures(row => {
      if (!row.pictures?.includes(P2)) return null;
      return { pictures: [P1], refsRemoved: 1, released: [P2] };
    });
    const after = dbTimestamp();

    expect(result.refsRemoved).toBe(1);
    expect([...result.released]).toEqual([P2]);
    const updated = await b.itemRepo.get(changed.id);
    expect(updated?.pictures).toBe(JSON.stringify([P1]));
    expect(updated?.updated_at).not.toBe(OLD_STAMP);
    const updatedAt = updated?.updated_at ?? '';
    expect(updatedAt >= before && updatedAt <= after).toBe(true);
    expect((await b.itemRepo.get(untouched.id))?.updated_at).toBe(OLD_STAMP);
  });

  it('respects itemIds filtering and returns an empty result for an empty id list', async () => {
    const b = await setup();
    const first = await seedItem(b, [P1, P2], 'First');
    const second = await seedItem(b, [P1, P2], 'Second');
    const rewrite = () => ({
      pictures: [P1],
      refsRemoved: 1,
      released: [P2],
    });

    const filtered = await b.rewrite.rewriteItemPictures(rewrite, [first.id]);
    expect(filtered.refsRemoved).toBe(1);
    expect((await b.itemRepo.get(first.id))?.pictures).toBe(JSON.stringify([P1]));
    expect((await b.itemRepo.get(second.id))?.pictures).toBe(JSON.stringify([P1, P2]));

    const empty = await b.rewrite.rewriteItemPictures(rewrite, []);
    expect(empty.refsRemoved).toBe(0);
    expect(empty.released.size).toBe(0);
    expect((await b.itemRepo.get(first.id))?.pictures).toBe(JSON.stringify([P1]));
  });

  it('keeps updated_at untouched when touchUpdatedAt is false', async () => {
    const b = await setup();
    const item = await seedItem(b, [P1, P2], 'Repoint');

    const result = await b.rewrite.rewriteItemPictures(
      () => ({ pictures: [P3, P2], refsRemoved: 1, released: [P1] }),
      undefined,
      false,
    );

    expect(result.refsRemoved).toBe(1);
    const stored = await b.itemRepo.get(item.id);
    expect(stored?.pictures).toBe(JSON.stringify([P3, P2]));
    expect(stored?.updated_at).toBe(OLD_STAMP);
  });

  it('deduplicates released URIs across multiple rows', async () => {
    const b = await setup();
    const first = await seedItem(b, [P1, P2], 'First');
    const second = await seedItem(b, [P1, P2], 'Second');

    const result = await b.rewrite.rewriteItemPictures(() => ({
      pictures: [P2],
      refsRemoved: 1,
      released: [P1],
    }));

    expect(result.refsRemoved).toBe(2);
    expect([...result.released]).toEqual([P1]);
    expect((await b.itemRepo.get(first.id))?.pictures).toBe(JSON.stringify([P2]));
    expect((await b.itemRepo.get(second.id))?.pictures).toBe(JSON.stringify([P2]));
  });

  it('rolls back all rewrites when the callback throws mid-transaction', async () => {
    const b = await setup();
    const first = await seedItem(b, [P1, P2], 'First');
    const second = await seedItem(b, [P1, P2], 'Second');
    let calls = 0;

    await expect(
      b.rewrite.rewriteItemPictures(() => {
        calls += 1;
        if (calls === 2) throw new Error('boom');
        return { pictures: [P1], refsRemoved: 1, released: [P2] };
      }),
    ).rejects.toThrow('boom');

    expect((await b.itemRepo.get(first.id))?.pictures).toBe(JSON.stringify([P1, P2]));
    expect((await b.itemRepo.get(second.id))?.pictures).toBe(JSON.stringify([P1, P2]));
    expect((await b.itemRepo.get(first.id))?.updated_at).toBe(OLD_STAMP);
  });
});
