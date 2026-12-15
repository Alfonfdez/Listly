import { describe, expect, it } from 'vitest';
import {
  BACKUP_JSON_OVERHEAD_BYTES,
  base64DecodedBytes,
  base64EncodedBytes,
  estimateBackupBaseBytes,
  estimateBackupBytes,
  utf8ByteLength,
} from '../../src/utils/byteSize';

describe('byteSize', () => {
  it('converts between raw and base64 sizes in 3-byte groups', () => {
    expect(base64EncodedBytes(0)).toBe(0);
    expect(base64EncodedBytes(1)).toBe(4);
    expect(base64EncodedBytes(3)).toBe(4);
    expect(base64EncodedBytes(1000)).toBe(1336);
    expect(base64DecodedBytes('QUJD')).toBe(3);
    expect(base64DecodedBytes('QQ==')).toBe(1);
    expect(base64DecodedBytes('QUI=')).toBe(2);
    expect(base64DecodedBytes('')).toBe(0);
  });

  it('estimates a backup from its JSON base plus one entry per photo file', () => {
    const files = [
      { name: 'item_photo_a.jpg', size: 3 },
      { name: 'item_photo_b.jpg', size: 1000 },
    ];

    expect(estimateBackupBytes(500, files)).toBe(
      500
      + BACKUP_JSON_OVERHEAD_BYTES
      + (16 + 32 + 4)
      + (16 + 32 + 1336),
    );
  });

  it('handles an empty photo payload', () => {
    expect(estimateBackupBytes(100, [])).toBe(100 + BACKUP_JSON_OVERHEAD_BYTES);
  });

  it('estimates the backup base without copying the photo payload', () => {
    const pictures = JSON.stringify([`data:image/jpeg;base64,${'A'.repeat(1000)}`]);
    const items = [{ name: 'Milk', pictures }];
    const lists = [{ id: 1, name: 'Groceries' }];

    expect(estimateBackupBaseBytes(items, lists)).toBe(
      utf8ByteLength(JSON.stringify({ items, lists })),
    );
  });

  it('measures strings in UTF-8 bytes rather than UTF-16 code units', () => {
    expect(utf8ByteLength('abc')).toBe(3);
    expect(utf8ByteLength('é')).toBe(2);
    expect(utf8ByteLength('€')).toBe(3);
    expect(utf8ByteLength('😀')).toBe(4);
  });
});
