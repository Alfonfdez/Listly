import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Directory, File, Paths } from './fileIo';
import { isWeb } from './platform';
import { MAX_PHOTO_DIMENSION, PHOTO_QUALITY } from '../constants/types';
import { fileUriPath, isPhotoFileName, parsePhotoFilePath, parsePhotoField } from './photoUri';
import { platformCrypto } from './vaultCrypto';

export function parseItemPhotos(pictures: string | null | undefined): string[] {
  return parsePhotoField(pictures);
}

export function serializeItemPhotos(photos: string[]): string | null {
  return photos.length > 0 ? JSON.stringify(photos) : null;
}

/** Content-addressed name: identical stored bytes always land in one file. */
export function itemPhotoFileName(hash: string): string {
  return `item_photo_${hash}.jpg`;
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

export interface SavedPhoto {
  uri: string;
  /** False when an identical photo already existed and was reused. */
  created: boolean;
}

/**
 * Re-encodes a picked/taken photo as JPEG, downscales it to `MAX_PHOTO_DIMENSION`
 * on the longest side and stores it: a content-addressed file on native (the
 * SHA-256 of the stored bytes), an inline data URI on web. Re-encoding also
 * drops the original metadata and normalizes the orientation, and identical
 * photos reuse the same file instead of growing the backup.
 */
export async function savePickedPhoto(asset: PickedPhoto): Promise<SavedPhoto> {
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
  const base64 = isWeb ? saved.base64 : await new File(saved.uri).base64();
  if (!base64) throw new Error('Photo could not be encoded');
  if (isWeb) {
    return { uri: `data:image/jpeg;base64,${base64}`, created: false };
  }

  const hash = await platformCrypto.sha256Hex(base64);
  const dest = appPhotoUri(itemPhotoFileName(hash));
  try {
    const destination = new File(dest);
    const created = !destination.exists;
    if (created) await new File(saved.uri).copy(destination, { overwrite: true });
    return { uri: dest, created };
  } finally {
    try {
      new File(saved.uri).delete();
    } catch {
      // The cache copy is disposable; a failed cleanup must not lose the photo.
    }
  }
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

/**
 * Photos are content-addressed, so a copy/duplicate/merge shares the same file
 * and URI instead of writing a second copy. File deletion is reference-aware
 * (see the repositories), so the last owner removes it.
 */
export async function duplicateItemPhotos(photos: string[]): Promise<string[]> {
  return [...photos];
}
