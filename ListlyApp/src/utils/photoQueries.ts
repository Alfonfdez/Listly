import { itemTotals, type PhotoGroup } from './photoLibrary';

/** One selectable reference: a photo under a specific item. */
export interface PhotoRef {
  itemId: number;
  uri: string;
}

export function photoRefKey(ref: PhotoRef): string {
  return `${ref.itemId}:${ref.uri}`;
}

/** Visible references in display order; a duplicated URI in one item counts once. */
export function visiblePhotoRefs(groups: readonly PhotoGroup[]): PhotoRef[] {
  const refs: PhotoRef[] = [];
  const seen = new Set<string>();
  for (const group of groups) {
    for (const item of group.items) {
      for (const photo of item.photos) {
        if (photo.missing) continue;
        const ref = { itemId: item.id, uri: photo.uri };
        const key = photoRefKey(ref);
        if (seen.has(key)) continue;
        seen.add(key);
        refs.push(ref);
      }
    }
  }
  return refs;
}

export function missingPhotoUris(groups: readonly PhotoGroup[]): string[] {
  const uris = new Set<string>();
  for (const group of groups) {
    for (const item of group.items) {
      for (const photo of item.photos) {
        if (photo.missing) uris.add(photo.uri);
      }
    }
  }
  return [...uris];
}

/** Filters by collection/list/item name and optionally keeps only missing references. */
export function filterPhotoLibrary(
  groups: readonly PhotoGroup[],
  query: string,
  missingOnly: boolean,
  collectionNameById?: ReadonlyMap<number, string>,
): PhotoGroup[] {
  const normalized = query.trim().toLowerCase();
  const matches = (text: string) => normalized === '' || text.toLowerCase().includes(normalized);

  return groups.flatMap(group => {
    const collectionMatch = group.collectionId !== null
      && collectionNameById !== undefined
      && matches(collectionNameById.get(group.collectionId) ?? '');
    const listMatch = matches(group.name);
    const items = group.items.flatMap(item => {
      const photos = missingOnly ? item.photos.filter(photo => photo.missing) : item.photos;
      if (photos.length === 0 || !(collectionMatch || listMatch || matches(item.name))) return [];
      const bytes = photos.reduce((sum, photo) => sum + photo.bytes, 0);
      return [{ ...item, photos, bytes }];
    });
    if (items.length === 0) return [];
    const totals = itemTotals(items);
    return [{
      ...group,
      items,
      bytes: totals.bytes,
      photoCount: totals.photoCount,
    }];
  });
}
