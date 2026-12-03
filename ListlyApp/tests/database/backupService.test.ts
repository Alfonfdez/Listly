import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { initSqlJsOnce, resetMockDatabase } from './sqliteMock';

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

const photoMocks = vi.hoisted(() => ({ deleteItemPhotos: vi.fn() }));

vi.mock('../../src/utils/itemPhotos', async () => {
  const actual = await vi.importActual<typeof import('../../src/utils/itemPhotos')>('../../src/utils/itemPhotos');
  return { ...actual, deleteItemPhotos: photoMocks.deleteItemPhotos };
});

photoMocks.deleteItemPhotos.mockImplementation(async () => {});

await import('expo-sqlite');

const PHOTO = 'file:///docs/item_photo_1700000000000_1.jpg';

describe('importBackup photo cleanup', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    photoMocks.deleteItemPhotos.mockClear();
    vi.resetModules();
    resetMockDatabase();
    const { initDatabase } = await import('../../src/database/database');
    await initDatabase();
  });

  async function seedListWithPhoto(): Promise<void> {
    const { listRepo } = await import('../../src/database/repositories/listRepo');
    const { itemRepo } = await import('../../src/database/repositories/itemRepo');
    const list = await listRepo.create({ name: 'Photos', color: '#22D3EE', icon: 'cart-outline' });
    await itemRepo.create({
      list_id: list.id,
      name: 'With photo',
      checked: 0,
      note: null,
      pictures: JSON.stringify([PHOTO]),
      position: 0,
    });
  }

  it('deletes the previous photo files the snapshot no longer references', async () => {
    await seedListWithPhoto();
    const { exportBackup, importBackup } = await import('../../src/database/backupService');

    const snapshot = JSON.parse(await exportBackup());
    snapshot.data.items[0].pictures = null;

    await importBackup(JSON.stringify(snapshot));

    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledTimes(1);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([PHOTO]);
  });

  it('keeps a photo the imported snapshot still references', async () => {
    await seedListWithPhoto();
    const { exportBackup, importBackup } = await import('../../src/database/backupService');

    const json = await exportBackup();
    await importBackup(json);

    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
  });
});
