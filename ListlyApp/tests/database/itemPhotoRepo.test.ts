import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DatabaseHandle } from '../../src/database/types';
import { initSqlJsOnce, openDatabaseSync, resetMockDatabase } from './sqliteMock';
import { migrateTestDatabase } from './migrateTestDatabase';
import { dbTimestamp } from '../../src/utils/formatters';
import type { listRepo } from '../../src/database/repositories/listRepo';
import type { itemRepo } from '../../src/database/repositories/itemRepo';
import type { itemPhotoRepo } from '../../src/database/repositories/itemPhotoRepo';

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
  lists: typeof listRepo;
  items: typeof itemRepo;
  photos: typeof itemPhotoRepo;
};

async function createBackend(): Promise<Backend> {
  vi.resetModules();
  resetMockDatabase();
  const db = openDatabaseSync('Listly.db') as unknown as DatabaseHandle;
  await db.execAsync('PRAGMA foreign_keys = ON;');

  await migrateTestDatabase(db);

  const { listRepo: lists } = await import('../../src/database/repositories/listRepo');
  const { itemRepo: items } = await import('../../src/database/repositories/itemRepo');
  const { itemPhotoRepo: photos } = await import('../../src/database/repositories/itemPhotoRepo');
  return { lists, items, photos };
}

describe('itemPhotoRepo.removePhotos', () => {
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

    const result = await b.photos.removePhotos([P1]);
    const stored = await b.items.get(item.id);

    expect(result).toEqual({ refsRemoved: 1, filesReleased: 1 });
    expect(JSON.parse(stored?.pictures ?? '[]')).toEqual([P2]);
    expect(stored?.note).toBe('keep me');
    expect(stored?.position).toBe(0);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([P1]);
  });

  it('clears the column when the last photo goes', async () => {
    const { item } = await seedPhotoItem([P1]);

    await b.photos.removePhotos([P1]);

    expect((await b.items.get(item.id))?.pictures).toBeNull();
  });

  it('removes a reference whose file is already gone', async () => {
    const { item } = await seedPhotoItem([MISSING]);

    const result = await b.photos.removePhotos([MISSING]);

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

    const result = await b.photos.removePhotos([P1]);

    expect(result.refsRemoved).toBe(2);
    expect(JSON.parse((await b.items.get(item.id))?.pictures ?? '[]')).toEqual([P2]);
    expect((await b.items.get(second.id))?.pictures).toBeNull();
  });

  it('stamps updated_at on the affected item', async () => {
    const { item } = await seedPhotoItem([P1, P2]);
    const before = dbTimestamp();

    await b.photos.removePhotos([P1]);

    const after = dbTimestamp();
    expectStamped((await b.items.get(item.id))!.updated_at, before, after);
    expect((await b.items.get(item.id))?.created_at).toBe(item.created_at);
  });

  it('ignores an empty selection', async () => {
    const { item } = await seedPhotoItem([P1]);

    const result = await b.photos.removePhotos([]);

    expect(result).toEqual({ refsRemoved: 0, filesReleased: 0 });
    expect(JSON.parse((await b.items.get(item.id))?.pictures ?? '[]')).toEqual([P1]);
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
  });
});

describe('itemPhotoRepo.removePhotoRefs', () => {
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

    const result = await b.photos.removePhotoRefs([{ itemId: item.id, uri: PHOTO }]);

    expect(result).toEqual({ refsRemoved: 1, filesReleased: 0 });
    expect((await b.items.get(item.id))?.pictures).toBeNull();
    expect(JSON.parse((await b.items.get(second.id))?.pictures ?? '[]')).toEqual([PHOTO, OTHER]);
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
  });

  it('counts only the references the item actually had', async () => {
    const { item } = await seed([PHOTO]);

    const result = await b.photos.removePhotoRefs([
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

    await b.photos.removePhotoRefs([{ itemId: item.id, uri: PHOTO }]);
    const result = await b.photos.removePhotoRefs([{ itemId: second.id, uri: PHOTO }]);

    expect(result).toEqual({ refsRemoved: 1, filesReleased: 1 });
    expect(JSON.parse((await b.items.get(second.id))?.pictures ?? '[]')).toEqual([OTHER]);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([PHOTO]);
  });

  it('ignores an unknown item or URI', async () => {
    const { item } = await seed([PHOTO]);

    const result = await b.photos.removePhotoRefs([{ itemId: 99_999, uri: PHOTO }]);

    expect(result).toEqual({ refsRemoved: 0, filesReleased: 0 });
    expect((await b.items.get(item.id))?.pictures).toBe(JSON.stringify([PHOTO]));
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
  });
});

describe('itemPhotoRepo.replacePhotoUris', () => {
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

    const result = await b.photos.replacePhotoUris(new Map([[OLD, CANONICAL]]));

    expect(result).toEqual({ refsUpdated: 2, filesReleased: 1 });
    expect(JSON.parse((await b.items.get(first.id))?.pictures ?? '[]')).toEqual([CANONICAL]);
    expect(JSON.parse((await b.items.get(second.id))?.pictures ?? '[]')).toEqual([CANONICAL]);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([OLD]);
  });

  it('dedupes the same canonical URI inside one item', async () => {
    const list = await b.lists.create({ name: 'Photos', color: '#22D3EE', icon: 'cart-outline', collection_id: null });
    const item = await b.items.create({ list_id: list.id, name: 'a', checked: 0, note: null, pictures: JSON.stringify([OLD, OLD_2]), position: 0 });

    await b.photos.replacePhotoUris(new Map([[OLD, CANONICAL], [OLD_2, CANONICAL]]));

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

    await b.photos.replacePhotoUris(new Map([[OLD, CANONICAL]]));

    expect((await b.items.get(item.id))?.updated_at).toBe('2020-01-01 00:00:00');
  });
});
