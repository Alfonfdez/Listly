import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Directory, File, Paths } from './fileIo';
import { isWeb } from './platform';
import { logError, ERROR_SCOPE } from './errors';
import { MAX_PHOTO_DIMENSION, PHOTO_QUALITY } from '../constants/types';
import { fileUriPath, isPhotoFileName, parsePhotoFilePath, parsePhotoField } from './photoUri';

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

/** Absolute URI of an app photo stored in the document directory. */
export function appPhotoUri(name: string): string {
  return Paths.document.uri + name;
}

export interface PickedPhoto {
  uri: string;
  width?: number;
  height?: number;
}

/**
 * Re-encodes a picked/taken photo as JPEG, downscales it to `MAX_PHOTO_DIMENSION`
 * on the longest side and stores it: a document-directory file on native, an
 * inline data URI on web. Re-encoding also drops the original metadata and
 * normalizes the orientation.
 */
export async function savePickedPhoto(asset: PickedPhoto): Promise<string> {
  const context = ImageManipulator.manipulate(asset.uri);
  const longSide = Math.max(asset.width ?? 0, asset.height ?? 0);
  if (longSide > MAX_PHOTO_DIMENSION) {
    const scale = MAX_PHOTO_DIMENSION / longSide;
    context.resize({
      width: Math.round((asset.width ?? 0) * scale),
      height: Math.round((asset.height ?? 0) * scale),
    });
  }
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({
    compress: PHOTO_QUALITY,
    format: SaveFormat.JPEG,
    base64: isWeb,
  });
  if (isWeb) {
    if (!saved.base64) throw new Error('Photo could not be encoded');
    return `data:image/jpeg;base64,${saved.base64}`;
  }
  const dest = appPhotoUri(itemPhotoFileName());
  try {
    await new File(saved.uri).copy(new File(dest), { overwrite: true });
  } finally {
    try {
      new File(saved.uri).delete();
    } catch {
      // The cache copy is disposable; a failed cleanup must not lose the photo.
    }
  }
  return dest;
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

/** Whether the photo name is one the app itself produces (and may overwrite). */
export function isStoredPhotoName(name: string): boolean {
  return isPhotoFileName(name);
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
  const dest = appPhotoUri(itemPhotoFileName());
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
