import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  appPhotoUri,
  deleteItemPhotos,
  isAppPhotoUri,
  itemPhotoFileName,
  listStoredPhotoFiles,
  listStoredPhotoUris,
  readStoredPhotoBase64,
  storedPhotoExists,
  writeStoredPhotoBase64,
} from '../../src/utils/photoStorage';

const { MockFile, MockDirectory, files, state, documentUri } = vi.hoisted(() => {
  const files = new Map<string, string>();
  const state = { failList: false, failDelete: false, failExists: false };
  const documentUri = 'file:///data/user/0/com.listly.app/files/';
  class MockFile {
    uri: string;
    constructor(uri: string) {
      this.uri = uri;
    }
    get exists(): boolean {
      if (state.failExists) throw new Error('exists failed');
      return files.has(this.uri);
    }
    get name(): string {
      return this.uri.split('/').pop() ?? '';
    }
    get size(): number {
      return 12;
    }
    delete(): void {
      if (state.failDelete) throw new Error('delete failed');
      files.delete(this.uri);
    }
    async base64(): Promise<string> {
      return files.get(this.uri) ?? '';
    }
    write(value: string): void {
      files.set(this.uri, value);
    }
  }
  class MockDirectory {
    list(): MockFile[] {
      if (state.failList) throw new Error('list failed');
      return [...files.keys()].map(uri => new MockFile(uri));
    }
  }
  return { MockFile, MockDirectory, files, state, documentUri };
});

vi.mock('expo-file-system', () => ({
  File: MockFile,
  Directory: MockDirectory,
  Paths: { document: { uri: documentUri } },
}));

const APP_PHOTO = `${documentUri}item_photo_1700000000000_1.jpg`;

describe('photoStorage', () => {
  beforeEach(() => {
    files.clear();
    state.failList = false;
    state.failDelete = false;
    state.failExists = false;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('builds content-addressed file names and document URIs', () => {
    const name = itemPhotoFileName('b'.repeat(64));
    expect(name).toBe(`item_photo_${'b'.repeat(64)}.jpg`);
    expect(appPhotoUri(name)).toBe(`${documentUri}${name}`);
    expect(isAppPhotoUri(appPhotoUri(name))).toBe(true);
  });

  it('lists only app photo files with their sizes and tolerates failures', () => {
    const hashed = `${documentUri}item_photo_${'a'.repeat(64)}.jpg`;
    files.set(APP_PHOTO, 'AA');
    files.set(hashed, 'BB');
    files.set(`${documentUri}listly.db`, 'CC');

    expect(listStoredPhotoFiles()).toEqual([
      { name: 'item_photo_1700000000000_1.jpg', size: 12 },
      { name: `item_photo_${'a'.repeat(64)}.jpg`, size: 12 },
    ]);
    expect(listStoredPhotoUris()).toEqual([APP_PHOTO, hashed]);

    state.failList = true;
    expect(listStoredPhotoFiles()).toEqual([]);
    expect(listStoredPhotoUris()).toEqual([]);
  });

  it('writes, reads and checks stored photo files', async () => {
    const name = 'item_photo_1700000000000_1.jpg';
    expect(storedPhotoExists(name)).toBe(false);

    writeStoredPhotoBase64(name, 'QUJD');
    expect(files.get(appPhotoUri(name))).toBe('QUJD');
    expect(storedPhotoExists(name)).toBe(true);
    await expect(readStoredPhotoBase64(name)).resolves.toBe('QUJD');

    state.failExists = true;
    expect(storedPhotoExists(name)).toBe(false);
  });

  it('accepts only app-owned document photo URIs', () => {
    expect(isAppPhotoUri(APP_PHOTO)).toBe(true);
    expect(isAppPhotoUri('file:///data/user/0/com.other/files/item_photo_1_1.jpg')).toBe(false);
    expect(isAppPhotoUri(`${documentUri}sub/item_photo_1_1.jpg`)).toBe(false);
    expect(isAppPhotoUri(`${documentUri}listly.db`)).toBe(false);
    expect(isAppPhotoUri(`${documentUri}photo_1_1.jpg`)).toBe(false);
    expect(isAppPhotoUri(`${documentUri}../item_photo_1_1.jpg`)).toBe(false);
    expect(isAppPhotoUri('data:image/png;base64,AAA')).toBe(false);
    expect(isAppPhotoUri('https://example.com/item_photo_1_1.jpg')).toBe(false);
  });

  it('deletes app photos only, handles empty lists and logs deletion failures', async () => {
    files.set(APP_PHOTO, 'AA');
    files.set(`${documentUri}item_photo_1700000000001_2.jpg`, 'BB');
    const foreign = 'file:///data/user/0/com.listly.app/databases/listly.db';
    files.set(foreign, 'CC');

    await deleteItemPhotos([
      APP_PHOTO,
      `${documentUri}item_photo_1700000000001_2.jpg`,
      foreign,
      'data:image/png;base64,AAA',
    ]);
    expect([...files.keys()]).toEqual([foreign]);

    await expect(deleteItemPhotos([])).resolves.toBeUndefined();

    files.set(APP_PHOTO, 'AA');
    state.failDelete = true;
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    await expect(deleteItemPhotos([APP_PHOTO])).resolves.toBeUndefined();
    expect(errorSpy).toHaveBeenCalled();
    expect(files.has(APP_PHOTO)).toBe(true);
  });
});
