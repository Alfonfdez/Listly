import { PHOTO_CONFIRM, type PhotoConfirm } from '../constants/types';
import type { PhotoRef } from './photoQueries';

export type PhotoDeleteTarget =
  | { kind: 'refs'; refs: PhotoRef[] }
  | { kind: 'uris'; uris: string[] }
  | { kind: 'empty' };

/** Target references/URIs for confirming a selected or missing photo delete. */
export function resolvePhotoDeleteTargets({
  confirm,
  selectedIds,
  refsByKey,
  missingUris,
}: {
  confirm: PhotoConfirm;
  selectedIds: ReadonlySet<string>;
  refsByKey: ReadonlyMap<string, PhotoRef>;
  missingUris: string[];
}): PhotoDeleteTarget {
  if (confirm === PHOTO_CONFIRM.delete) {
    const refs = [...selectedIds]
      .map(key => refsByKey.get(key))
      .filter((ref): ref is PhotoRef => ref !== undefined);
    return refs.length > 0 ? { kind: 'refs', refs } : { kind: 'empty' };
  }
  return missingUris.length > 0 ? { kind: 'uris', uris: missingUris } : { kind: 'empty' };
}
