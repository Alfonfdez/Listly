import { buildBackup, applyBackup, parseBackup, serializeBackup, BACKUP_ERROR, BackupValidationError, type BackupSnapshot } from './backup';
import { initDatabase, SCHEMA_VERSION } from './database';
import { collectAllPhotoUris } from './wipe';
import { autoMergeDuplicatePhotos } from './photoDedupe';
import { MAX_BACKUP_BYTES } from '../constants/types';
import { BackupTooLargeError, ERROR_SCOPE, logError } from '../utils/errors';
import { isWeb } from '../utils/platform';
import { isPhotoFileName, JPEG_DATA_URI_PREFIX, MAX_PHOTO_URI_LENGTH, parsePhotoFilePath, DATA_URI_PREFIX, dataUriPayload } from '../utils/photoUri';
import { estimateBackupBytes, utf8ByteLength } from '../utils/byteSize';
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
  /** Payload to put back when the import fails; null for a newly created file. */
  previousBase64: string | null;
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
  const estimate = estimateBackupBytes(utf8ByteLength(base), files);
  if (estimate > MAX_BACKUP_BYTES) {
    throw new BackupTooLargeError(estimate, MAX_BACKUP_BYTES);
  }
  for (const file of files) {
    try {
      const base64 = await readStoredPhotoBase64(file.name);
      const dataUri = `${JPEG_DATA_URI_PREFIX}${base64}`;
      if (dataUri.length > MAX_PHOTO_URI_LENGTH) {
        // The backup format cannot carry this legacy file; omit it and let the
        // importer report it through the existing missing-photos path.
        logError(ERROR_SCOPE.embedPhoto, new Error(`Photo ${file.name} exceeds the embeddable size`));
        continue;
      }
      snapshot.data.photos[file.name] = dataUri;
    } catch (error) {
      // A missing file must not block the whole export; import reports it.
      logError(ERROR_SCOPE.embedPhoto, error);
    }
  }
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
        const previousBase64 = storedPhotoExists(name) ? await readStoredPhotoBase64(name) : null;
        // Record before writing so a partially written file is restored too.
        written.push({ name, previousBase64 });
        writeStoredPhotoBase64(name, payload);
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
    await restorePhotosWrittenByImport(written);
    throw error;
  }
}

/** Restores the files an import overwrote and deletes only the ones it created. */
async function restorePhotosWrittenByImport(written: WrittenPhoto[]): Promise<void> {
  for (const photo of written) {
    if (photo.previousBase64 === null) continue;
    try {
      writeStoredPhotoBase64(photo.name, photo.previousBase64);
    } catch (error) {
      logError(ERROR_SCOPE.embedPhoto, error);
    }
  }
  const created = written
    .filter(photo => photo.previousBase64 === null)
    .map(photo => appPhotoUri(photo.name));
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
