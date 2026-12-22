import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DatabaseHandle, DatabaseRunResult } from '../../src/database/types';

const photoMocks = vi.hoisted(() => ({
  deleteItemPhotos: vi.fn(),
  listStoredPhotoUris: vi.fn<() => string[]>(() => []),
}));

vi.mock('../../src/utils/itemPhotos', () => ({
  deleteItemPhotos: photoMocks.deleteItemPhotos,
  listStoredPhotoUris: photoMocks.listStoredPhotoUris,
  // The real parser, kept dependency-free so the module under test stays light.
  parseItemPhotos: (pictures: string | null | undefined): string[] => {
    if (!pictures) return [];
    try {
      const parsed = JSON.parse(pictures);
      return Array.isArray(parsed) ? parsed : [pictures];
    } catch {
      return [pictures];
    }
  },
}));

interface FakeHandle extends DatabaseHandle {
  timeline: string[];
}

function makeHandle(
  rows: { pictures: string | null }[],
  options: { failOn?: string } = {},
): FakeHandle {
  const timeline: string[] = [];
  const handle: FakeHandle = {
    timeline,
    async execAsync() {},
    async runAsync(source: string): Promise<DatabaseRunResult> {
      timeline.push(source);
      if (options.failOn && source.includes(options.failOn)) {
        throw new Error('wipe failed');
      }
      return { lastInsertRowId: 0, changes: 1 };
    },
    async getFirstAsync() {
      return null;
    },
    async getAllAsync<T>() {
      return rows as T[];
    },
    async withTransactionAsync(task: () => Promise<void>) {
      await task();
    },
  };
  return handle;
}

describe('wipeRows', () => {
  beforeEach(() => {
    photoMocks.deleteItemPhotos.mockClear();
    photoMocks.listStoredPhotoUris.mockReset();
    photoMocks.listStoredPhotoUris.mockReturnValue([]);
  });

  it('deletes the photo files only after the rows are gone', async () => {
    const { wipeRows } = await import('../../src/database/wipe');
    const handle = makeHandle([{ pictures: '["file:///a.jpg","file:///b.jpg"]' }, { pictures: null }]);
    photoMocks.deleteItemPhotos.mockImplementation(async () => {
      handle.timeline.push('photos');
    });

    await wipeRows(handle, { keepSettings: false });

    expect(handle.timeline).toEqual([
      'DELETE FROM items',
      'DELETE FROM lists',
      'DELETE FROM collections',
      'DELETE FROM config',
      'DELETE FROM vaults',
      'photos',
    ]);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledTimes(1);
    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith(['file:///a.jpg', 'file:///b.jpg']);
  });

  it('keeps the photo files when the wipe fails', async () => {
    const { wipeRows } = await import('../../src/database/wipe');
    const handle = makeHandle([{ pictures: '["file:///a.jpg"]' }], { failOn: 'DELETE FROM lists' });
    photoMocks.listStoredPhotoUris.mockReturnValue(['file:///orphan.jpg']);

    await expect(wipeRows(handle, { keepSettings: true })).rejects.toThrow('wipe failed');
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
  });

  it('deletes stored orphan photos too and dedupes references', async () => {
    const { wipeRows } = await import('../../src/database/wipe');
    const handle = makeHandle([{ pictures: '["file:///a.jpg"]' }]);
    photoMocks.listStoredPhotoUris.mockReturnValue(['file:///a.jpg', 'file:///orphan.jpg']);

    await wipeRows(handle, { keepSettings: false });

    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith([
      'file:///a.jpg',
      'file:///orphan.jpg',
    ]);
  });

  it('deletes stored-only orphan photos when there are no item rows', async () => {
    const { wipeRows } = await import('../../src/database/wipe');
    const handle = makeHandle([]);
    photoMocks.listStoredPhotoUris.mockReturnValue(['file:///orphan.jpg']);

    await wipeRows(handle, { keepSettings: true });

    expect(photoMocks.deleteItemPhotos).toHaveBeenCalledWith(['file:///orphan.jpg']);
  });

  it('keeps the config row when settings are preserved', async () => {
    const { wipeRows } = await import('../../src/database/wipe');
    const handle = makeHandle([]);

    await wipeRows(handle, { keepSettings: true });

    expect(handle.timeline).not.toContain('DELETE FROM config');
    expect(handle.timeline).toContain('DELETE FROM vaults');
    expect(photoMocks.deleteItemPhotos).not.toHaveBeenCalled();
  });
});
