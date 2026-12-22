import { applyBackup, buildBackup } from './backup';
import { BACKUP_ERROR, BackupValidationError, parseBackup, serializeBackup } from './backupFormat';
import { initDatabase, SCHEMA_VERSION } from './database';
import { collectAllPhotoUris } from './wipe';
import { autoMergeDuplicatePhotos } from './photoDedupe';
import {
  deleteUnreferencedImportPhotos,
  embedBackupPhotos,
  prepareImportedPhotos,
  restorePhotosWrittenByImport,
} from './backupPhotos';
import { MAX_BACKUP_BYTES } from '../constants/types';
import { BackupTooLargeError } from '../utils/errors';
import { estimateBackupBytes, utf8ByteLength } from '../utils/byteSize';
import { listStoredPhotoFiles } from '../utils/itemPhotos';

export { BackupValidationError };

export interface ImportBackupResult {
  /** File references the backup did not carry bytes for (older format or missing file). */
  missingPhotos: number;
}

export async function exportBackup(): Promise<string> {
  const db = await initDatabase();
  const snapshot = await buildBackup(db, SCHEMA_VERSION);
  const base = serializeBackup(snapshot);
  const files = listStoredPhotoFiles();
  const estimate = estimateBackupBytes(utf8ByteLength(base), files);
  if (estimate > MAX_BACKUP_BYTES) {
    throw new BackupTooLargeError(estimate, MAX_BACKUP_BYTES);
  }
  await embedBackupPhotos(snapshot, files);
  const json = serializeBackup(snapshot);
  const bytes = utf8ByteLength(json);
  if (bytes > MAX_BACKUP_BYTES) {
    throw new BackupTooLargeError(bytes, MAX_BACKUP_BYTES);
  }
  return json;
}

export async function importBackup(json: string): Promise<ImportBackupResult> {
  const snapshot = parseBackup(json);
  if (snapshot.schema > SCHEMA_VERSION) {
    throw new BackupValidationError(BACKUP_ERROR.newerVersion, 'Backup comes from a newer app version');
  }
  const db = await initDatabase();
  // The previous rows are replaced, so their photo files only become orphans
  // once the import commits. Collect them first, delete them after.
  const previousPhotos = await collectAllPhotoUris(db);
  const prepared = await prepareImportedPhotos(snapshot);
  try {
    await applyBackup(db, prepared.snapshot);
  } catch (error) {
    await restorePhotosWrittenByImport(prepared.written);
    throw error;
  }
  await deleteUnreferencedImportPhotos(previousPhotos, prepared.snapshot, prepared.written);
  // Legacy files in the backup may contain the same photo under several names.
  await autoMergeDuplicatePhotos();
  return { missingPhotos: prepared.missingPhotos };
}
