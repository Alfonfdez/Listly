import type { Translations } from '../i18n/en';
import type { PhotoEntry } from './photoLibrary';
import { photoRefKey } from './photoQueries';

/** Number of photos that are not missing for an item card header. */
export function nonMissingPhotoCount(photos: readonly PhotoEntry[]): number {
  return photos.filter(photo => !photo.missing).length;
}

export interface PhotoCellMeta {
  selected: boolean;
  sharedCaption: string | null;
}

/** Selection state and shared-owner caption for one photo cell. */
export function photoCellMeta({
  itemId,
  photo,
  selectedIds,
  labels,
}: {
  itemId: number;
  photo: PhotoEntry;
  selectedIds: ReadonlySet<string>;
  labels: Pick<Translations, 'photos_also_in' | 'photos_also_in_count'>;
}): PhotoCellMeta {
  const refKey = photoRefKey({ itemId, uri: photo.uri });
  const selected = selectedIds.has(refKey);
  const others = photo.owners.filter(owner => owner.itemId !== itemId);
  const sharedCaption = others.length === 0
    ? null
    : others.length === 1
      ? labels.photos_also_in(others[0].itemName)
      : labels.photos_also_in_count(others.length);
  return { selected, sharedCaption };
}
