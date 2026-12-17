import { describe, expect, it } from 'vitest';
import { resolvePhotoDeleteTargets } from '../../src/utils/photoDeleteTargets';
import { PHOTO_CONFIRM } from '../../src/constants/types';
import { photoRefKey, type PhotoRef } from '../../src/utils/photoQueries';

const REF_A: PhotoRef = { itemId: 1, uri: 'file:///a.jpg' };
const REF_B: PhotoRef = { itemId: 2, uri: 'file:///b.jpg' };
const KEY_A = photoRefKey(REF_A);
const KEY_B = photoRefKey(REF_B);

const REFS = new Map<string, PhotoRef>([
  [KEY_A, REF_A],
  [KEY_B, REF_B],
]);

describe('resolvePhotoDeleteTargets', () => {
  it('maps selected keys to refs in selection order for delete confirm', () => {
    expect(resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.delete,
      selectedIds: new Set([KEY_B, KEY_A]),
      refsByKey: REFS,
      missingUris: ['file:///missing.jpg'],
    })).toEqual({ kind: 'refs', refs: [REF_B, REF_A] });
  });

  it('skips unknown selected keys and keeps resolvable refs', () => {
    expect(resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.delete,
      selectedIds: new Set(['unknown:key', KEY_A]),
      refsByKey: REFS,
      missingUris: [],
    })).toEqual({ kind: 'refs', refs: [REF_A] });
  });

  it('returns empty for empty selection or unresolved keys', () => {
    expect(resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.delete,
      selectedIds: new Set(),
      refsByKey: REFS,
      missingUris: ['file:///missing.jpg'],
    })).toEqual({ kind: 'empty' });

    expect(resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.delete,
      selectedIds: new Set(['unknown:key']),
      refsByKey: REFS,
      missingUris: [],
    })).toEqual({ kind: 'empty' });
  });

  it('returns missing URIs and ignores selected refs for missing confirm', () => {
    const missingUris = ['file:///missing-a.jpg', 'file:///missing-b.jpg'];
    expect(resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.missing,
      selectedIds: new Set([KEY_A]),
      refsByKey: REFS,
      missingUris,
    })).toEqual({ kind: 'uris', uris: missingUris });
  });

  it('returns empty for missing confirm without missing URIs', () => {
    expect(resolvePhotoDeleteTargets({
      confirm: PHOTO_CONFIRM.missing,
      selectedIds: new Set([KEY_A]),
      refsByKey: REFS,
      missingUris: [],
    })).toEqual({ kind: 'empty' });
  });
});
