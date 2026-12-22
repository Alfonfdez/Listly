import { ERROR_SCOPE, logError } from '../utils/errors';
import { preparePhotoMerge, scanPhotoDuplicates } from '../utils/photoMerge';
import { itemPhotoRepo } from './repositories/itemPhotoRepo';

export interface PhotoDedupeResult {
  files: number;
  freedBytes: number;
}

/**
 * One-time content dedupe of the stored photo files. Safe to call repeatedly:
 * identical files are repointed to the canonical hash name and the extra copies
 * are deleted after the transaction; unique photos are never read.
 *
 * Runs silently at startup and after a backup import, so legacy duplicates are
 * cleaned without a user action.
 */
export async function autoMergeDuplicatePhotos(): Promise<PhotoDedupeResult> {
  try {
    const groups = await scanPhotoDuplicates();
    if (groups.length === 0) return { files: 0, freedBytes: 0 };
    const prepared = await preparePhotoMerge(groups);
    if (prepared.mapping.size === 0) return { files: 0, freedBytes: 0 };
    await itemPhotoRepo.replacePhotoUris(prepared.mapping);
    return { files: prepared.files, freedBytes: prepared.freedBytes };
  } catch (error) {
    logError(ERROR_SCOPE.duplicatePhotos, error);
    return { files: 0, freedBytes: 0 };
  }
}
