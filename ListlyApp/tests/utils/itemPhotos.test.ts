import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  deleteItemPhotos,
  duplicateItemPhotos,
  isAppPhotoUri,
  itemPhotoFileName,
  listStoredPhotoFiles,
  parseItemPhotos,
  savePickedPhoto,
  serializeItemPhotos,
} from '../../src/utils/itemPhotos';

const manipulator = vi.hoisted(() => ({
  manipulate: vi.fn(),
  resize: vi.fn(),
  renderAsync: vi.fn(),
  saveAsync: vi.fn(),
}));

vi.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: manipulator.manipulate },
  SaveFormat: { JPEG: 'jpeg' },
}));

const { MockFile, MockDirectory, files, documentUri } = vi.hoisted(() => {
  const files = new Map<string, boolean>();
  const documentUri = 'file:///data/user/0/com.listly.app/files/';
  class MockFile {
    uri: string;
    constructor(uri: string) {
      this.uri = uri;
    }
    get exists(): boolean {
      return files.get(this.uri) ?? false;
    }
    get name(): string {
      return this.uri.split('/').pop() ?? '';
    }
    get size(): number {
      return 12;
    }
    delete(): void {
      files.delete(this.uri);
    }
    async copy(dest: MockFile): Promise<void> {
      if (!files.get(this.uri)) throw new Error('missing source');
      files.set(dest.uri, true);
    }
    async base64(): Promise<string> {
      return 'QUJD';
    }
    write(): void {
      files.set(this.uri, true);
    }
  }
  class MockDirectory {
    list(): MockFile[] {
      return [...files.keys()].map(uri => new MockFile(uri));
    }
  }
  return { MockFile, MockDirectory, files, documentUri };
});

vi.mock('expo-file-system', () => ({
  File: MockFile,
  Directory: MockDirectory,
  Paths: { document: { uri: documentUri } },
}));

const APP_PHOTO = `${documentUri}item_photo_1700000000000_1.jpg`;

describe('itemPhotos', () => {
  beforeEach(() => {
    files.clear();
    manipulator.manipulate.mockClear();
    manipulator.resize.mockClear();
    manipulator.renderAsync.mockClear();
    manipulator.saveAsync.mockClear();
    manipulator.manipulate.mockReturnValue({
      resize: manipulator.resize,
      renderAsync: manipulator.renderAsync,
    });
    manipulator.renderAsync.mockResolvedValue({ saveAsync: manipulator.saveAsync });
    manipulator.saveAsync.mockResolvedValue({
      uri: `${documentUri}manipulated.jpg`,
      width: 1600,
      height: 1200,
    });
  });

  describe('parseItemPhotos', () => {
    it('returns an empty array for null and undefined', () => {
      expect(parseItemPhotos(null)).toEqual([]);
      expect(parseItemPhotos(undefined)).toEqual([]);
    });

    it('parses a JSON array of uris', () => {
      expect(parseItemPhotos('["file://a","file://b"]')).toEqual(['file://a', 'file://b']);
    });

    it('treats a non-array value as a single legacy photo', () => {
      expect(parseItemPhotos('file://legacy')).toEqual(['file://legacy']);
    });

    it('treats invalid JSON as a single legacy photo', () => {
      expect(parseItemPhotos('not-json')).toEqual(['not-json']);
    });
  });

  describe('serializeItemPhotos', () => {
    it('returns null for an empty array', () => {
      expect(serializeItemPhotos([])).toBeNull();
    });

    it('serializes a photo array to a JSON string', () => {
      expect(serializeItemPhotos(['file://a', 'file://b'])).toBe('["file://a","file://b"]');
    });
  });

  describe('isAppPhotoUri', () => {
    it('accepts a photo the app wrote in its documents directory', () => {
      expect(isAppPhotoUri(APP_PHOTO)).toBe(true);
    });

    it('rejects files outside the documents directory', () => {
      expect(isAppPhotoUri('file:///data/user/0/com.other/files/item_photo_1_1.jpg')).toBe(false);
      expect(isAppPhotoUri(`${documentUri}sub/item_photo_1_1.jpg`)).toBe(false);
    });

    it('rejects a documents file the app did not name like a photo', () => {
      expect(isAppPhotoUri(`${documentUri}listly.db`)).toBe(false);
      expect(isAppPhotoUri(`${documentUri}photo_1_1.jpg`)).toBe(false);
    });

    it('rejects traversal, data uris and non-file schemes', () => {
      expect(isAppPhotoUri(`${documentUri}../item_photo_1_1.jpg`)).toBe(false);
      expect(isAppPhotoUri('data:image/png;base64,AAA')).toBe(false);
      expect(isAppPhotoUri('https://example.com/item_photo_1_1.jpg')).toBe(false);
    });
  });

  describe('deleteItemPhotos', () => {
    it('deletes existing app photo files', async () => {
      files.set(APP_PHOTO, true);
      files.set(`${documentUri}item_photo_1700000000001_2.jpg`, true);
      await deleteItemPhotos([APP_PHOTO, `${documentUri}item_photo_1700000000001_2.jpg`]);
      expect(files.size).toBe(0);
    });

    it('leaves files that the app does not own', async () => {
      const foreign = 'file:///data/user/0/com.listly.app/databases/listly.db';
      files.set(foreign, true);
      await deleteItemPhotos([foreign]);
      expect(files.has(foreign)).toBe(true);
    });

    it('leaves data uris untouched', async () => {
      files.set(APP_PHOTO, true);
      await deleteItemPhotos(['data:image/png;base64,AAA']);
      expect(files.has(APP_PHOTO)).toBe(true);
    });

    it('is a no-op for an empty list', async () => {
      await expect(deleteItemPhotos([])).resolves.toBeUndefined();
    });
  });

  describe('duplicateItemPhotos', () => {
    it('shares file and data uris instead of copying them', async () => {
      await expect(duplicateItemPhotos([APP_PHOTO, 'data:image/png;base64,AAA'])).resolves.toEqual([
        APP_PHOTO,
        'data:image/png;base64,AAA',
      ]);
    });
  });

  describe('savePickedPhoto', () => {
    it('downscales a large photo, stores a content-addressed JPEG and removes the cache file', async () => {
      const cache = `${documentUri}manipulated.jpg`;
      files.set(cache, true);

      const saved = await savePickedPhoto({ uri: 'file:///picker/big.heic', width: 4000, height: 3000 });

      expect(manipulator.manipulate).toHaveBeenCalledWith('file:///picker/big.heic');
      expect(manipulator.resize).toHaveBeenCalledWith({ width: 1600, height: 1200 });
      expect(manipulator.saveAsync).toHaveBeenCalledWith({
        compress: 0.7,
        format: 'jpeg',
        base64: false,
      });
      expect(saved.uri).toMatch(new RegExp(`^${documentUri}item_photo_[a-f0-9]{64}\\.jpg$`));
      expect(saved.created).toBe(true);
      expect(files.has(saved.uri)).toBe(true);
      expect(files.has(cache)).toBe(false);
    });

    it('reuses the file when the same photo is saved again', async () => {
      const cache = `${documentUri}manipulated.jpg`;
      files.set(cache, true);
      const first = await savePickedPhoto({ uri: 'file:///picker/big.heic', width: 4000, height: 3000 });

      files.set(cache, true);
      const second = await savePickedPhoto({ uri: 'file:///picker/big.heic', width: 4000, height: 3000 });

      expect(second.uri).toBe(first.uri);
      expect(first.created).toBe(true);
      expect(second.created).toBe(false);
      expect(files.has(cache)).toBe(false);
    });

    it('does not upscale a photo that is already small', async () => {
      files.set(`${documentUri}manipulated.jpg`, true);

      await savePickedPhoto({ uri: 'file:///picker/small.jpg', width: 800, height: 600 });

      expect(manipulator.resize).not.toHaveBeenCalled();
      expect(manipulator.saveAsync).toHaveBeenCalledTimes(1);
    });
  });

  describe('listStoredPhotoFiles', () => {
    it('lists only app photo files with their sizes', () => {
      const hashed = `${documentUri}item_photo_${'a'.repeat(64)}.jpg`;
      files.set(APP_PHOTO, true);
      files.set(hashed, true);
      files.set(`${documentUri}listly.db`, true);

      expect(listStoredPhotoFiles()).toEqual([
        { name: 'item_photo_1700000000000_1.jpg', size: 12 },
        { name: `item_photo_${'a'.repeat(64)}.jpg`, size: 12 },
      ]);
    });
  });

  describe('itemPhotoFileName', () => {
    it('builds the content-addressed name from the hash', () => {
      const name = itemPhotoFileName('b'.repeat(64));
      expect(name).toBe(`item_photo_${'b'.repeat(64)}.jpg`);
      expect(isAppPhotoUri(`${documentUri}${name}`)).toBe(true);
    });
  });
});
