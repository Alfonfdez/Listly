import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { initSqlJsOnce, resetMockDatabase } from './sqliteMock';
import { MAX_BACKUP_BYTES } from '../../src/constants/types';
import { MAX_PHOTO_URI_LENGTH } from '../../src/utils/photoUri';

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

const photoMocks = vi.hoisted(() => ({
  deleteItemPhotos: vi.fn(),
  listStoredPhotoFiles: vi.fn(),
  readStoredPhotoBase64: vi.fn(),
  writeStoredPhotoBase64: vi.fn(),
  storedPhotoExists: vi.fn(),
}));

vi.mock('../../src/utils/itemPhotos', async () => {
  const actual = await vi.importActual<typeof import('../../src/utils/itemPhotos')>('../../src/utils/itemPhotos');
  return {
    ...actual,
    deleteItemPhotos: photoMocks.deleteItemPhotos,
    listStoredPhotoFiles: photoMocks.listStoredPhotoFiles,
    readStoredPhotoBase64: photoMocks.readStoredPhotoBase64,
    writeStoredPhotoBase64: photoMocks.writeStoredPhotoBase64,
    storedPhotoExists: photoMocks.storedPhotoExists,
  };
});

photoMocks.deleteItemPhotos.mockImplementation(async () => {});
photoMocks.listStoredPhotoFiles.mockReturnValue([]);
photoMocks.readStoredPhotoBase64.mockResolvedValue('');
photoMocks.writeStoredPhotoBase64.mockImplementation(() => {});
photoMocks.storedPhotoExists.mockReturnValue(false);

await import('expo-sqlite');

const PHOTO_NAME = 'item_photo_1700000000000_1.jpg';
const PHOTO = `file:///${PHOTO_NAME}`;
const OTHER_NAME = 'item_photo_1700000000001_2.jpg';
const OTHER_PHOTO = `file:///${OTHER_NAME}`;

describe('importBackup photo cleanup', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    photoMocks.deleteItemPhotos.mockClear();
    photoMocks.listStoredPhotoFiles.mockClear();
    photoMocks.readStoredPhotoBase64.mockClear();
    photoMocks.writeStoredPhotoBase64.mockClear();
    photoMocks.storedPhotoExists.mockClear();
    photoMocks.listStoredPhotoFiles.mockReturnValue([]);
    photoMocks.storedPhotoExists.mockReturnValue(false);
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

  it('embeds every stored photo file in the exported backup', async () => {
    photoMocks.listStoredPhotoFiles.mockReturnValue([{ name: PHOTO_NAME, size: 12 }]);
    photoMocks.readStoredPhotoBase64.mockResolvedValue('QUJD');
    const { exportBackup } = await import('../../src/database/backupService');

    const snapshot = JSON.parse(await exportBackup());

    expect(snapshot.data.photos).toEqual({ [PHOTO_NAME]: 'data:image/jpeg;base64,QUJD' });
  });

  it('skips a stored photo that cannot fit the import URI cap', async () => {
    photoMocks.listStoredPhotoFiles.mockReturnValue([{ name: PHOTO_NAME, size: 12 }]);
    photoMocks.readStoredPhotoBase64.mockResolvedValueOnce('A'.repeat(MAX_PHOTO_URI_LENGTH));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { exportBackup } = await import('../../src/database/backupService');

    const snapshot = JSON.parse(await exportBackup());

    expect(snapshot.data.photos[PHOTO_NAME]).toBeUndefined();
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('imports a content-addressed photo name', async () => {
    const name = `item_photo_${'a'.repeat(64)}.jpg`;
    const { exportBackup, importBackup } = await import('../../src/database/backupService');

    const snapshot = JSON.parse(await exportBackup());
    snapshot.data.photos = { [name]: 'data:image/jpeg;base64,QUJD' };
    await importBackup(JSON.stringify(snapshot));

    expect(photoMocks.writeStoredPhotoBase64).toHaveBeenCalledWith(name, 'QUJD');
  });

  it('restores a file overwritten by a failed import', async () => {
    await seedListWithPhoto();
    const { exportBackup, importBackup } = await import('../../src/database/backupService');

    const snapshot = JSON.parse(await exportBackup());
    snapshot.data.photos = {
      [PHOTO_NAME]: 'data:image/jpeg;base64,TkVX',
      [OTHER_NAME]: 'data:image/jpeg;base64,TkVX',
    };
    photoMocks.storedPhotoExists.mockImplementation(name => name === PHOTO_NAME);
    photoMocks.readStoredPhotoBase64.mockResolvedValue('T0xE');
    photoMocks.writeStoredPhotoBase64
      .mockImplementationOnce(() => {})
      .mockImplementationOnce(() => {
        throw new Error('disk full');
      });

    await expect(importBackup(JSON.stringify(snapshot))).rejects.toThrow('disk full');

    expect(photoMocks.writeStoredPhotoBase64).toHaveBeenNthCalledWith(1, PHOTO_NAME, 'TkVX');
    expect(photoMocks.writeStoredPhotoBase64).toHaveBeenNthCalledWith(3, PHOTO_NAME, 'T0xE');
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([expect.stringContaining(OTHER_NAME)]);
  });

  it('refuses to export a backup above the size cap', async () => {
    photoMocks.listStoredPhotoFiles.mockReturnValue([{ name: PHOTO_NAME, size: MAX_BACKUP_BYTES }]);
    const { exportBackup } = await import('../../src/database/backupService');

    await expect(exportBackup()).rejects.toMatchObject({ name: 'BackupTooLargeError' });
  });

  it('writes embedded photos and rewrites the reference to this device', async () => {
    await seedListWithPhoto();
    const { exportBackup, importBackup } = await import('../../src/database/backupService');

    const snapshot = JSON.parse(await exportBackup());
    snapshot.data.photos = { [PHOTO_NAME]: 'data:image/jpeg;base64,QUJD' };

    const result = await importBackup(JSON.stringify(snapshot));

    expect(photoMocks.writeStoredPhotoBase64).toHaveBeenCalledWith(PHOTO_NAME, 'QUJD');
    expect(result.missingPhotos).toBe(0);
    const { itemRepo } = await import('../../src/database/repositories/itemRepo');
    const items = await itemRepo.listAll();
    expect(JSON.parse(items[0].pictures ?? '[]')).toEqual([PHOTO]);
  });

  it('counts file references the backup did not carry bytes for', async () => {
    await seedListWithPhoto();
    const { exportBackup, importBackup } = await import('../../src/database/backupService');

    const snapshot = JSON.parse(await exportBackup());

    const result = await importBackup(JSON.stringify(snapshot));

    expect(photoMocks.writeStoredPhotoBase64).not.toHaveBeenCalled();
    expect(result.missingPhotos).toBe(1);
  });

  it('keeps restored photos that only a locked list references', async () => {
    await seedListWithPhoto();
    const { exportBackup, importBackup } = await import('../../src/database/backupService');

    const snapshot = JSON.parse(await exportBackup());
    snapshot.data.items[0].pictures = null;
    snapshot.data.photos = { [OTHER_NAME]: 'data:image/jpeg;base64,QUJD' };

    await importBackup(JSON.stringify(snapshot));

    expect(photoMocks.writeStoredPhotoBase64).toHaveBeenCalledWith(OTHER_NAME, 'QUJD');
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([PHOTO]);
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalledWith([OTHER_PHOTO]);
  });
});
