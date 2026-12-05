import { buildBackup, applyBackup, parseBackup, serializeBackup, BackupValidationError, type BackupSnapshot } from './backup';
import { initDatabase, SCHEMA_VERSION } from './database';
import { collectAllPhotoUris } from './wipe';
import { deleteItemPhotos, parseItemPhotos } from '../utils/itemPhotos';

export { BackupValidationError };

export async function exportBackup(): Promise<string> {
  const db = await initDatabase();
  const snapshot = await buildBackup(db, SCHEMA_VERSION);
  return serializeBackup(snapshot);
}

export async function importBackup(json: string): Promise<void> {
  const snapshot = parseBackup(json);
  if (snapshot.schema > SCHEMA_VERSION) {
    throw new BackupValidationError('newer_version', 'Backup comes from a newer app version');
  }
  const db = await initDatabase();
  // The previous rows are replaced, so their photo files only become orphans
  // once the import commits. Collect them first, delete them after.
  const previousPhotos = await collectAllPhotoUris(db);
  await applyBackup(db, snapshot);
  await deleteUnreferencedImportPhotos(previousPhotos, snapshot);
}

/** Removes the previous photo files that the imported snapshot does not use. */
async function deleteUnreferencedImportPhotos(
  previousPhotos: string[],
  snapshot: BackupSnapshot,
): Promise<void> {
  if (previousPhotos.length === 0) return;
  const imported = new Set<string>();
  for (const item of snapshot.data.items) {
    for (const uri of parseItemPhotos(item.pictures)) {
      imported.add(uri);
    }
  }
  const orphans = previousPhotos.filter(uri => !imported.has(uri));
  if (orphans.length > 0) {
    await deleteItemPhotos(orphans);
  }
}
