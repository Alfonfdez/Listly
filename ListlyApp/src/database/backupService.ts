import { buildBackup, applyBackup, parseBackup, serializeBackup, BackupValidationError, type BackupSnapshot } from './backup';
import { initDatabase, SCHEMA_VERSION } from './database';
import { collectAllPhotoUris } from './wipe';
import { autoMergeDuplicatePhotos } from './photoDedupe';
import { MAX_BACKUP_BYTES } from '../constants/types';
import { BackupTooLargeError, ERROR_SCOPE, logError } from '../utils/errors';
import { isWeb } from '../utils/platform';
import { isPhotoFileName, JPEG_DATA_URI_PREFIX, parsePhotoFilePath, DATA_URI_PREFIX, dataUriPayload } from '../utils/photoUri';
import { estimateBackupBytes } from '../utils/byteSize';
import {
  appPhotoUri,
  deleteItemPhotos,
  listStoredPhotoFiles,
  parseItemPhotos,
  readStoredPhotoBase64,
  serializeItemPhotos,
  storedPhotoExists,
  writeStoredPhotoBase64,
} from '../utils/itemPhotos';

export { BackupValidationError };

export interface ImportBackupResult {
  /** File references the backup did not carry bytes for (older format or missing file). */
  missingPhotos: number;
}

interface WrittenPhoto {
  name: string;
  existedBefore: boolean;
}

interface PreparedImport {
  snapshot: BackupSnapshot;
  missingPhotos: number;
  written: WrittenPhoto[];
}

export async function exportBackup(): Promise<string> {
  const db = await initDatabase();
  const snapshot = await buildBackup(db, SCHEMA_VERSION);
  const base = serializeBackup(snapshot);
  const files = listStoredPhotoFiles();
  const estimate = estimateBackupBytes(base.length, files);
  if (estimate > MAX_BACKUP_BYTES) {
    throw new BackupTooLargeError(estimate, MAX_BACKUP_BYTES);
  }
  for (const file of files) {
    try {
      const base64 = await readStoredPhotoBase64(file.name);
      snapshot.data.photos[file.name] = `${JPEG_DATA_URI_PREFIX}${base64}`;
    } catch (error) {
      // A missing file must not block the whole export; import reports it.
      logError(ERROR_SCOPE.embedPhoto, error);
    }
  }
  const json = serializeBackup(snapshot);
  if (json.length > MAX_BACKUP_BYTES) {
    throw new BackupTooLargeError(json.length, MAX_BACKUP_BYTES);
  }
  return json;
}

export async function importBackup(json: string): Promise<ImportBackupResult> {
  const snapshot = parseBackup(json);
  if (snapshot.schema > SCHEMA_VERSION) {
    throw new BackupValidationError('newer_version', 'Backup comes from a newer app version');
  }
  const db = await initDatabase();
  // The previous rows are replaced, so their photo files only become orphans
  // once the import commits. Collect them first, delete them after.
  const previousPhotos = await collectAllPhotoUris(db);
  const prepared = await prepareImportedPhotos(snapshot);
  try {
    await applyBackup(db, prepared.snapshot);
  } catch (error) {
    await deletePhotosWrittenByImport(prepared.written);
    throw error;
  }
  await deleteUnreferencedImportPhotos(previousPhotos, prepared.snapshot, prepared.written);
  // Legacy files in the backup may contain the same photo under several names.
  await autoMergeDuplicatePhotos();
  return { missingPhotos: prepared.missingPhotos };
}

/**
 * Writes the embedded photo bytes into this device's document directory and
 * rewrites every stored URI to the local path. Vault (locked-list) payloads are
 * encrypted and untouched, so their photos are restored under their original
 * names and the encrypted URIs keep resolving on Android.
 */
async function prepareImportedPhotos(snapshot: BackupSnapshot): Promise<PreparedImport> {
  const photos = snapshot.data.photos;
  const written: WrittenPhoto[] = [];
  const missing = new Set<string>();

  const localUriFor = (uri: string): string => {
    const parsed = parsePhotoFilePath(uri);
    if (!parsed) return uri;
    if (!photos[parsed.name]) missing.add(parsed.name);
    if (isWeb) return photos[parsed.name] ?? uri;
    return appPhotoUri(parsed.name);
  };

  try {
    if (!isWeb) {
      for (const [name, dataUri] of Object.entries(photos)) {
        if (!isPhotoFileName(name)) continue;
        const payload = dataUriPayload(dataUri);
        if (payload === null) continue;
        const existedBefore = storedPhotoExists(name);
        writeStoredPhotoBase64(name, payload);
        written.push({ name, existedBefore });
      }
    }
    for (const item of snapshot.data.items) {
      const uris = parseItemPhotos(item.pictures);
      if (uris.length === 0) continue;
      item.pictures = serializeItemPhotos(
        uris.map(uri => (uri.startsWith(DATA_URI_PREFIX) ? uri : localUriFor(uri))),
      );
    }
    return { snapshot, missingPhotos: missing.size, written };
  } catch (error) {
    await deletePhotosWrittenByImport(written);
    throw error;
  }
}

/** Rolls back only files that did not exist before the failed import. */
async function deletePhotosWrittenByImport(written: WrittenPhoto[]): Promise<void> {
  const created = written.filter(photo => !photo.existedBefore).map(photo => appPhotoUri(photo.name));
  if (created.length > 0) {
    await deleteItemPhotos(created);
  }
}

/** Removes the previous photo files that the imported snapshot does not use. */
async function deleteUnreferencedImportPhotos(
  previousPhotos: string[],
  snapshot: BackupSnapshot,
  written: WrittenPhoto[],
): Promise<void> {
  if (previousPhotos.length === 0) return;
  const imported = new Set<string>();
  for (const item of snapshot.data.items) {
    for (const uri of parseItemPhotos(item.pictures)) {
      imported.add(uri);
    }
  }
  // Files restored from the embedded payload also cover vault/locked-list
  // photos, whose URIs live inside the encrypted payload.
  for (const photo of written) {
    imported.add(appPhotoUri(photo.name));
  }
  const orphans = previousPhotos.filter(uri => !imported.has(uri));
  if (orphans.length > 0) {
    await deleteItemPhotos(orphans);
  }
}
