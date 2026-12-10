import { describe, expect, it, vi } from 'vitest';
import {
  duplicatePhotoGroups,
  photoMergeMapping,
  preparePhotoMerge,
  scanPhotoDuplicates,
  type HashedPhotoFile,
} from '../../src/utils/photoMerge';

const fileMocks = vi.hoisted(() => {
  const files = new Map<string, { base64: string; size: number }>();
  return {
    files,
    listStoredPhotoFiles: vi.fn(() => [...files.entries()].map(([name, file]) => ({ name, size: file.size }))),
    readStoredPhotoBase64: vi.fn(async (name: string) => {
      const file = files.get(name);
      if (!file) throw new Error('missing');
      return file.base64;
    }),
    storedPhotoExists: vi.fn((name: string) => files.has(name)),
    writeStoredPhotoBase64: vi.fn((name: string, base64: string) => {
      files.set(name, { base64, size: base64.length });
    }),
  };
});

vi.mock('../../src/utils/itemPhotos', () => ({
  appPhotoUri: (name: string) => `file:///${name}`,
  itemPhotoFileName: (hash: string) => `item_photo_${hash}.jpg`,
  listStoredPhotoFiles: fileMocks.listStoredPhotoFiles,
  readStoredPhotoBase64: fileMocks.readStoredPhotoBase64,
  storedPhotoExists: fileMocks.storedPhotoExists,
  writeStoredPhotoBase64: fileMocks.writeStoredPhotoBase64,
}));

vi.mock('../../src/utils/vaultCrypto', () => ({
  platformCrypto: {
    sha256Hex: async (data: string) => (data === 'SAME' ? 'a'.repeat(64) : 'b'.repeat(64)),
  },
}));

vi.mock('../../src/utils/platform', () => ({ isWeb: false }));

const HASH = 'a'.repeat(64);

function file(name: string, hash: string, size: number): HashedPhotoFile {
  return { name, hash, size };
}

describe('duplicatePhotoGroups', () => {
  it('ignores unique files and groups identical ones by hash', () => {
    const groups = duplicatePhotoGroups([
      file('item_photo_1_1.jpg', HASH, 100),
      file('item_photo_2_2.jpg', HASH, 100),
      file('item_photo_3_3.jpg', 'b'.repeat(64), 200),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].canonicalName).toBe(`item_photo_${HASH}.jpg`);
    expect(groups[0].names).toEqual(['item_photo_1_1.jpg', 'item_photo_2_2.jpg']);
    expect(groups[0].freedBytes).toBe(100);
  });

  it('keeps an existing canonical file and frees the rest', () => {
    const canonical = `item_photo_${HASH}.jpg`;
    const groups = duplicatePhotoGroups([
      file(canonical, HASH, 100),
      file('item_photo_1_1.jpg', HASH, 100),
      file('item_photo_2_2.jpg', HASH, 100),
    ]);

    expect(groups[0].names[0]).toBe(canonical);
    expect(groups[0].freedBytes).toBe(200);
  });

  it('copies the first duplicate when no canonical file exists yet', () => {
    const groups = duplicatePhotoGroups([
      file('item_photo_1_1.jpg', HASH, 100),
      file('item_photo_2_2.jpg', HASH, 100),
      file('item_photo_3_3.jpg', HASH, 100),
    ]);

    // One file becomes the canonical copy; the other two are freed.
    expect(groups[0].freedBytes).toBe(200);
  });
});

describe('scanPhotoDuplicates and preparePhotoMerge', () => {
  it('hashes the stored files, copies one duplicate to the canonical name and maps the rest', async () => {
    fileMocks.files.clear();
    fileMocks.files.set('item_photo_1_1.jpg', { base64: 'SAME', size: 10 });
    fileMocks.files.set('item_photo_2_2.jpg', { base64: 'SAME', size: 10 });
    fileMocks.files.set('item_photo_3_3.jpg', { base64: 'OTHER', size: 20 });

    const groups = await scanPhotoDuplicates();
    expect(groups).toHaveLength(1);
    const canonical = `item_photo_${'a'.repeat(64)}.jpg`;
    expect(groups[0].canonicalName).toBe(canonical);

    const prepared = await preparePhotoMerge(groups);

    expect(fileMocks.files.has(canonical)).toBe(true);
    expect(prepared.files).toBe(2);
    expect(prepared.freedBytes).toBe(10);
    expect(prepared.mapping.get('file:///item_photo_1_1.jpg')).toBe(`file:///${canonical}`);
    expect(prepared.mapping.get('file:///item_photo_2_2.jpg')).toBe(`file:///${canonical}`);
    expect(prepared.mapping.has(`file:///${canonical}`)).toBe(false);
  });

  it('reuses an existing canonical file', async () => {
    fileMocks.files.clear();
    const canonical = `item_photo_${'a'.repeat(64)}.jpg`;
    fileMocks.files.set(canonical, { base64: 'SAME', size: 10 });
    fileMocks.files.set('item_photo_1_1.jpg', { base64: 'SAME', size: 10 });

    const groups = await scanPhotoDuplicates();
    fileMocks.writeStoredPhotoBase64.mockClear();

    const prepared = await preparePhotoMerge(groups);

    expect(fileMocks.writeStoredPhotoBase64).not.toHaveBeenCalled();
    expect(prepared.files).toBe(1);
    expect(prepared.freedBytes).toBe(10);
  });
});

describe('photoMergeMapping', () => {
  it('repoints every duplicate to the canonical URI and leaves it alone', () => {
    const canonical = `item_photo_${HASH}.jpg`;
    const groups = duplicatePhotoGroups([
      file(canonical, HASH, 100),
      file('item_photo_1_1.jpg', HASH, 100),
      file('item_photo_2_2.jpg', HASH, 100),
    ]);

    const mapping = photoMergeMapping(groups);

    expect(mapping.size).toBe(2);
    expect(mapping.get('file:///item_photo_1_1.jpg')).toBe(`file:///${canonical}`);
    expect(mapping.get('file:///item_photo_2_2.jpg')).toBe(`file:///${canonical}`);
    expect(mapping.has(`file:///${canonical}`)).toBe(false);
  });
});
