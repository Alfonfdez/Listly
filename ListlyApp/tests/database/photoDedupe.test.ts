import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import { autoMergeDuplicatePhotos } from '../../src/database/photoDedupe';

const mocks = vi.hoisted(() => ({
  scan: vi.fn(),
  prepare: vi.fn(),
  replace: vi.fn(),
}));

vi.mock('../../src/utils/photoMerge', () => ({
  scanPhotoDuplicates: mocks.scan,
  preparePhotoMerge: mocks.prepare,
}));

vi.mock('../../src/database/repositories/itemPhotoRepo', () => ({
  itemPhotoRepo: { replacePhotoUris: mocks.replace },
}));

describe('autoMergeDuplicatePhotos', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.replace.mockResolvedValue({ refsUpdated: 1, filesReleased: 1 });
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it('does nothing when there are no duplicate groups', async () => {
    mocks.scan.mockResolvedValue([]);

    await expect(autoMergeDuplicatePhotos()).resolves.toEqual({ files: 0, freedBytes: 0 });
    expect(mocks.prepare).not.toHaveBeenCalled();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('repoints the duplicates and reports the freed size', async () => {
    const mapping = new Map([['file:///old.jpg', 'file:///new.jpg']]);
    mocks.scan.mockResolvedValue([
      { hash: 'a'.repeat(64), canonicalName: 'item_photo_a.jpg', names: ['old', 'new'], freedBytes: 100 },
    ]);
    mocks.prepare.mockResolvedValue({ mapping, files: 1, freedBytes: 100 });

    await expect(autoMergeDuplicatePhotos()).resolves.toEqual({ files: 1, freedBytes: 100 });
    expect(mocks.replace).toHaveBeenCalledWith(mapping);
  });

  it('logs a failure instead of throwing', async () => {
    mocks.scan.mockRejectedValue(new Error('boom'));

    await expect(autoMergeDuplicatePhotos()).resolves.toEqual({ files: 0, freedBytes: 0 });
    expect(errorSpy).toHaveBeenCalled();
  });
});
