/** Files created by the app: item_photo_<sha256>.<ext> or the legacy item_photo_<timestamp>_<counter>.<ext>. */
export const PHOTO_FILE_PREFIX = 'item_photo_';

const PHOTO_FILE_RE = new RegExp(
  `^${PHOTO_FILE_PREFIX}(?:\\d+_\\d+|[a-f0-9]{64})\\.(?:jpe?g|png|webp)$`,
  'i',
);

/**
 * Web photos are embedded as base64 data URIs. Keep the check broad for image
 * subtypes so older backups with HEIC/GIF/etc. remain importable.
 */
const DATA_PHOTO_RE = /^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+$/i;

/** A single picture value can be a base64 data URI, so it needs real headroom. */
export const MAX_PHOTO_URI_LENGTH = 8 * 1024 * 1024;

export function isPhotoFileName(name: string): boolean {
  return PHOTO_FILE_RE.test(name);
}

/** Decoded pathname of a file:// URI, or null for any other URI/scheme. */
export function fileUriPath(uri: string): string | null {
  if (!uri.startsWith('file://')) return null;
  const raw = uri.slice('file://'.length);
  const path = raw.startsWith('/') ? raw : `/${raw}`;
  try {
    return decodeURIComponent(path);
  } catch {
    return null;
  }
}

export interface PhotoFilePath {
  path: string;
  name: string;
}

/** Safe file URI whose basename is an app-created photo name. */
export function parsePhotoFilePath(uri: string): PhotoFilePath | null {
  const path = fileUriPath(uri);
  if (!path || path.includes('\0')) return null;
  const segments = path.split('/');
  if (segments.some(segment => segment === '.' || segment === '..')) return null;
  const name = segments[segments.length - 1] ?? '';
  return isPhotoFileName(name) ? { path, name } : null;
}

export function isDataPhotoUri(uri: string): boolean {
  return DATA_PHOTO_RE.test(uri);
}

/** File URI whose basename is an app-created photo name. */
export function isFilePhotoUri(uri: string): boolean {
  return parsePhotoFilePath(uri) !== null;
}

/** Whether a photo value from a backup is safe to accept. */
export function isImportablePhotoUri(uri: string): boolean {
  return uri.length <= MAX_PHOTO_URI_LENGTH && (isDataPhotoUri(uri) || isFilePhotoUri(uri));
}

/** JSON array of URIs; a legacy bare value is read as a single photo. */
export function parsePhotoField(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [value];
  } catch {
    return [value];
  }
}
