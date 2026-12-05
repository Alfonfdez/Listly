import { File, Paths } from './fileIo';
import { isWeb } from './platform';
import { logError, ERROR_SCOPE } from './errors';
import { fileUriPath, parsePhotoFilePath, parsePhotoField } from './photoUri';

let photoCounter = 0;

export function parseItemPhotos(pictures: string | null | undefined): string[] {
  return parsePhotoField(pictures);
}

export function serializeItemPhotos(photos: string[]): string | null {
  return photos.length > 0 ? JSON.stringify(photos) : null;
}

export function itemPhotoFileName(): string {
  photoCounter += 1;
  return `item_photo_${Date.now()}_${photoCounter}.jpg`;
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
      console.warn('Failed to delete photo:', uri, error);
    }
  }
}

export async function copyItemPhotoToStorage(src: string): Promise<string> {
  const dest = Paths.document.uri + itemPhotoFileName();
  await new File(src).copy(new File(dest), { overwrite: true });
  return dest;
}

export async function duplicateItemPhotos(photos: string[]): Promise<string[]> {
  const copies: string[] = [];
  for (const uri of photos) {
    if (uri.startsWith('data:')) {
      copies.push(uri);
      continue;
    }
    try {
      copies.push(await copyItemPhotoToStorage(uri));
    } catch (error) {
      // Never fall back to the original URI: two rows would share one file, and
      // deleting either item would remove the other one's photo.
      logError(ERROR_SCOPE.duplicatePhotos, error);
    }
  }
  return copies;
}
