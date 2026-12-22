import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File } from './fileIo';
import { isWeb } from './platform';
import { MAX_PHOTO_DIMENSION, PHOTO_QUALITY } from '../constants/types';
import { JPEG_DATA_URI_PREFIX, parsePhotoField } from './photoUri';
import { platformCrypto } from './vaultCrypto';
import { appPhotoUri, itemPhotoFileName } from './photoStorage';
import { DOMAIN_ERRORS } from '../constants/domainErrors';

export * from './photoStorage';

export function parseItemPhotos(pictures: string | null | undefined): string[] {
  return parsePhotoField(pictures);
}

export function serializeItemPhotos(photos: string[]): string | null {
  return photos.length > 0 ? JSON.stringify(photos) : null;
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
  if (!base64) throw new Error(DOMAIN_ERRORS.photoEncode);
  if (isWeb) {
    return { uri: `${JPEG_DATA_URI_PREFIX}${base64}`, created: false };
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
