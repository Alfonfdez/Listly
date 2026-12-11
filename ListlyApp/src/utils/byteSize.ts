/**
 * Byte-size helpers shared by the photo library and the backup exporter.
 *
 * Base64 stores 3 bytes in 4 characters, so the encoded/decoded sizes are
 * derived from that ratio instead of scattering `4 / 3` through the code.
 */

import type { StoredPhotoFile } from './itemPhotos';

/** Characters emitted per encoded group. */
export const BASE64_CHARS_PER_GROUP = 4;
/** Bytes covered by one encoded group. */
export const BASE64_BYTES_PER_GROUP = 3;

/** JSON/format slack around the photo payload (braces, quotes, separators). */
export const BACKUP_JSON_OVERHEAD_BYTES = 4096;
/** Per-file key, quotes and data-URI prefix inside the photo payload. */
export const BACKUP_PHOTO_ENTRY_OVERHEAD_BYTES = 32;

/**
 * UTF-8 byte length of a string. `String.length` counts UTF-16 code units, so
 * a non-ASCII backup could slip past the byte cap if it were used directly.
 */
export function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    if (code <= 0x7f) bytes += 1;
    else if (code <= 0x7ff) bytes += 2;
    else if (code <= 0xffff) bytes += 3;
    else bytes += 4;
  }
  return bytes;
}

/** Encoded length of `bytes` (each 3-byte group becomes 4 characters). */
export function base64EncodedBytes(bytes: number): number {
  return Math.ceil(Math.max(0, bytes) / BASE64_BYTES_PER_GROUP) * BASE64_CHARS_PER_GROUP;
}

/** Decoded size of a base64 string, subtracting its `=` padding. */
export function base64DecodedBytes(base64: string): number {
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(
    0,
    Math.floor((base64.length * BASE64_BYTES_PER_GROUP) / BASE64_CHARS_PER_GROUP) - padding,
  );
}

/**
 * Estimated serialized size of a backup: the JSON base plus one key and data
 * URI per embedded photo file, and the fixed JSON overhead. `baseBytes` is the
 * UTF-8 byte length of the serialized base.
 */
export function estimateBackupBytes(baseBytes: number, files: readonly StoredPhotoFile[]): number {
  return files.reduce(
    (total, file) => total
      + file.name.length
      + BACKUP_PHOTO_ENTRY_OVERHEAD_BYTES
      + base64EncodedBytes(file.size),
    baseBytes + BACKUP_JSON_OVERHEAD_BYTES,
  );
}
