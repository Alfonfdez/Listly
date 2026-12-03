import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  deleteItemPhotos,
  duplicateItemPhotos,
  isAppPhotoUri,
  itemPhotoFileName,
  parseItemPhotos,
  serializeItemPhotos,
} from '../../src/utils/itemPhotos';

const { MockFile, files, documentUri } = vi.hoisted(() => {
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
    delete(): void {
      files.delete(this.uri);
    }
  }
  return { MockFile, files, documentUri };
});

vi.mock('expo-file-system', () => ({
  File: MockFile,
  Paths: { document: { uri: documentUri } },
}));

const APP_PHOTO = `${documentUri}item_photo_1700000000000_1.jpg`;

describe('itemPhotos', () => {
  beforeEach(() => {
    files.clear();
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
    it('keeps data uris as they are', async () => {
      await expect(duplicateItemPhotos(['data:image/png;base64,AAA'])).resolves.toEqual([
        'data:image/png;base64,AAA',
      ]);
    });

    it('drops the photo instead of sharing the file when the copy fails', async () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      // MockFile has no `copy`, so copyItemPhotoToStorage throws.
      await expect(duplicateItemPhotos([APP_PHOTO])).resolves.toEqual([]);
      expect(errorSpy).toHaveBeenCalled();
      errorSpy.mockRestore();
    });
  });

  describe('itemPhotoFileName', () => {
    it('produces a unique, non-empty name each time', () => {
      const a = itemPhotoFileName();
      const b = itemPhotoFileName();
      expect(a.length).toBeGreaterThan(0);
      expect(b.length).toBeGreaterThan(0);
      expect(a).not.toBe(b);
      expect(isAppPhotoUri(`${documentUri}${a}`)).toBe(true);
    });
  });
});
