import { PHOTO_CONFIRM, PHOTO_DELETE_TARGET_KINDS, type PhotoConfirm } from '../constants/types';
import type { PhotoRef } from './photoQueries';

export type PhotoDeleteTarget =
  | { kind: typeof PHOTO_DELETE_TARGET_KINDS.refs; refs: PhotoRef[] }
  | { kind: typeof PHOTO_DELETE_TARGET_KINDS.uris; uris: string[] }
  | { kind: typeof PHOTO_DELETE_TARGET_KINDS.empty };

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
    return refs.length > 0
      ? { kind: PHOTO_DELETE_TARGET_KINDS.refs, refs }
      : { kind: PHOTO_DELETE_TARGET_KINDS.empty };
  }
  return missingUris.length > 0
    ? { kind: PHOTO_DELETE_TARGET_KINDS.uris, uris: missingUris }
    : { kind: PHOTO_DELETE_TARGET_KINDS.empty };
}
