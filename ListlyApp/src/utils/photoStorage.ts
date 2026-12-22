import { Directory, File, Paths } from './fileIo';
import { isWeb } from './platform';
import {
  fileUriPath,
  isPhotoFileName,
  parsePhotoFilePath,
  PHOTO_FILE_EXTENSION,
  PHOTO_FILE_PREFIX,
} from './photoUri';
import { ERROR_SCOPE, logError } from './errors';

/** Content-addressed name: identical stored bytes always land in one file. */
export function itemPhotoFileName(hash: string): string {
  return `${PHOTO_FILE_PREFIX}${hash}.${PHOTO_FILE_EXTENSION}`;
}

/** Absolute URI of an app photo stored in the document directory. */
export function appPhotoUri(name: string): string {
  return Paths.document.uri + name;
}

export interface StoredPhotoFile {
  name: string;
  size: number;
}

/** Every app photo file in the document directory (empty on web). */
export function listStoredPhotoFiles(): StoredPhotoFile[] {
  if (isWeb) return [];
  try {
    return new Directory(Paths.document)
      .list()
      .filter(entry => isPhotoFileName(entry.name))
      .map(entry => ({ name: entry.name, size: entry.size ?? 0 }));
  } catch {
    return [];
  }
}

/** Absolute URIs of every stored app photo file (empty on web). */
export function listStoredPhotoUris(): string[] {
  return listStoredPhotoFiles().map(file => appPhotoUri(file.name));
}

export async function readStoredPhotoBase64(name: string): Promise<string> {
  return new File(appPhotoUri(name)).base64();
}

export function writeStoredPhotoBase64(name: string, base64: string): void {
  new File(appPhotoUri(name)).write(base64, { encoding: 'base64' });
}

/** Whether a stored photo file already exists (used to avoid deleting it on a failed import). */
export function storedPhotoExists(name: string): boolean {
  try {
    return new File(appPhotoUri(name)).exists;
  } catch {
    return false;
  }
}

/**
 * Only files the app created, inside its own documents directory, are ever
 * deleted: a photo URI coming from an imported backup must not be able to
 * remove an arbitrary file. Web photos are data URIs and have no file.
 */
export function isAppPhotoUri(uri: string): boolean {
  if (isWeb) return false;
  const parsed = parsePhotoFilePath(uri);
  if (!parsed) return false;
  try {
    const root = Paths.document.uri;
    const rootPath = fileUriPath(root.endsWith('/') ? root : `${root}/`);
    if (!rootPath) return false;
    const rootWithSlash = rootPath.endsWith('/') ? rootPath : `${rootPath}/`;
    return parsed.path === `${rootWithSlash}${parsed.name}`;
  } catch {
    return false;
  }
}

export async function deleteItemPhotos(photos: string[]): Promise<void> {
  if (photos.length === 0) return;
  for (const uri of photos) {
    if (!isAppPhotoUri(uri)) continue;
    try {
      const file = new File(uri);
      if (file.exists) file.delete();
    } catch (error) {
      logError(ERROR_SCOPE.deletePhotoFile, error);
    }
  }
}
