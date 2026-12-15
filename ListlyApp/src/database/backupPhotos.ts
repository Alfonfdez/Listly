import type { BackupSnapshot } from './backupFormat';
import { ERROR_SCOPE, logError } from '../utils/errors';
import {
  appPhotoUri,
  deleteItemPhotos,
  parseItemPhotos,
  readStoredPhotoBase64,
  serializeItemPhotos,
  storedPhotoExists,
  writeStoredPhotoBase64,
  type StoredPhotoFile,
} from '../utils/itemPhotos';
import { isWeb } from '../utils/platform';
import {
  DATA_URI_PREFIX,
  JPEG_DATA_URI_PREFIX,
  MAX_PHOTO_URI_LENGTH,
  dataUriPayload,
  isPhotoFileName,
  parsePhotoFilePath,
} from '../utils/photoUri';

export interface WrittenPhoto {
  name: string;
  /** Payload to put back when the import fails; null for a newly created file. */
  previousBase64: string | null;
}

export interface PreparedImport {
  snapshot: BackupSnapshot;
  missingPhotos: number;
  written: WrittenPhoto[];
}

/** Embeds every stored photo file in the backup payload. */
export async function embedBackupPhotos(
  snapshot: BackupSnapshot,
  files: readonly StoredPhotoFile[],
): Promise<void> {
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
}

/**
 * Writes the embedded photo bytes into this device's document directory and
 * rewrites every stored URI to the local path. Vault (locked-list) payloads are
 * encrypted and untouched, so their photos are restored under their original
 * names and the encrypted URIs keep resolving on Android.
 */
export async function prepareImportedPhotos(snapshot: BackupSnapshot): Promise<PreparedImport> {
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
export async function restorePhotosWrittenByImport(written: WrittenPhoto[]): Promise<void> {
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
export async function deleteUnreferencedImportPhotos(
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
