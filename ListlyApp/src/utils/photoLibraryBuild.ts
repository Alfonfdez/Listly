import { parseItemPhotos } from './itemPhotos';
import { DATA_URI_PREFIX, dataUriPayload, parsePhotoFilePath } from './photoUri';
import {
  BACKUP_JSON_OVERHEAD_BYTES,
  base64DecodedBytes,
  estimateBackupBytes,
} from './byteSize';
import type {
  BuildPhotoLibraryInput,
  PhotoEntry,
  PhotoGroup,
  PhotoLibrary,
  PhotoOwner,
  PhotoItem,
} from './photoLibrary';

/** Decoded byte size of a base64 `data:` URI (0 when it is not one). */
export function dataUriBytes(uri: string): number {
  const payload = dataUriPayload(uri);
  return payload === null ? 0 : base64DecodedBytes(payload.replace(/\s/g, ''));
}

function photoEntry(
  uri: string,
  filesByName: ReadonlyMap<string, number>,
  web: boolean,
  owners: PhotoOwner[],
): PhotoEntry {
  if (uri.startsWith(DATA_URI_PREFIX)) {
    return { uri, bytes: dataUriBytes(uri), missing: false, sharedWith: owners.length, owners };
  }
  const parsed = parsePhotoFilePath(uri);
  if (!parsed || web) {
    return { uri, bytes: 0, missing: true, sharedWith: owners.length, owners };
  }
  const size = filesByName.get(parsed.name);
  return { uri, bytes: size ?? 0, missing: size === undefined, sharedWith: owners.length, owners };
}

/**
 * Distinct files behind these items: a shared URI counts once, a missing file
 * weighs 0 bytes and is not counted as a photo.
 */
export function itemTotals(items: readonly PhotoItem[]): { bytes: number; photoCount: number } {
  const seen = new Set<string>();
  let bytes = 0;
  let photoCount = 0;
  for (const item of items) {
    for (const photo of item.photos) {
      if (seen.has(photo.uri)) continue;
      seen.add(photo.uri);
      bytes += photo.bytes;
      if (!photo.missing) photoCount += 1;
    }
  }
  return { bytes, photoCount };
}

/**
 * Builds the cross-list photo library: items grouped by list, per-photo sizes,
 * missing references, the size that has no visible owner (locked-list photos or
 * orphans) and the estimated embedded-backup size.
 */
export function buildPhotoLibrary({ items, lists, files, web, baseBytes = 0 }: BuildPhotoLibraryInput): PhotoLibrary {
  const filesByName = new Map(files.map(file => [file.name, file.size]));
  const listById = new Map(lists.map(list => [list.id, list]));
  const groupsById = new Map<number, PhotoGroup>();
  const ownersByUri = new Map<string, PhotoOwner[]>();

  for (const item of items) {
    const list = listById.get(item.list_id);
    for (const uri of parseItemPhotos(item.pictures)) {
      if (!list) continue;
      let owners = ownersByUri.get(uri);
      if (!owners) {
        owners = [];
        ownersByUri.set(uri, owners);
      }
      if (!owners.some(owner => owner.itemId === item.id)) {
        owners.push({ listId: list.id, listName: list.name, itemId: item.id, itemName: item.name });
      }
    }
  }

  for (const item of items) {
    const photos = parseItemPhotos(item.pictures).map(uri =>
      photoEntry(uri, filesByName, web, ownersByUri.get(uri) ?? []));
    if (photos.length === 0) continue;
    const list = listById.get(item.list_id);
    if (!list) continue;
    let group = groupsById.get(list.id);
    if (!group) {
      group = {
        id: list.id,
        name: list.name,
        color: list.color,
        icon: list.icon,
        collectionId: list.collection_id,
        bytes: 0,
        photoCount: 0,
        items: [],
      };
      groupsById.set(list.id, group);
    }
    const bytes = photos.reduce((sum, photo) => sum + photo.bytes, 0);
    group.items.push({ id: item.id, name: item.name, position: item.position, bytes, photos });
  }

  const groups = lists
    .map(list => groupsById.get(list.id))
    .filter((group): group is PhotoGroup => group !== undefined)
    .map(group => {
      const items = [...group.items].sort((a, b) => a.position - b.position || a.id - b.id);
      const totals = itemTotals(items);
      return { ...group, items, bytes: totals.bytes, photoCount: totals.photoCount };
    });

  const unique = new Map<string, PhotoEntry>();
  for (const group of groups) {
    for (const item of group.items) {
      for (const photo of item.photos) {
        if (!unique.has(photo.uri)) unique.set(photo.uri, photo);
      }
    }
  }
  const visibleBytes = [...unique.values()].reduce((sum, photo) => sum + photo.bytes, 0);
  const missingCount = [...unique.values()].filter(photo => photo.missing).length;
  const storedBytes = web ? visibleBytes : files.reduce((sum, file) => sum + file.size, 0);
  const unlinkedBytes = Math.max(0, storedBytes - visibleBytes);
  const photoCount = [...unique.values()].filter(photo => !photo.missing).length;
  // Native exports embed every stored file; web photos already live (base64)
  // inside the item rows, so only the JSON base and the fixed overhead count.
  const backupEstimate = web
    ? BACKUP_JSON_OVERHEAD_BYTES + baseBytes
    : estimateBackupBytes(baseBytes, files);

  return {
    groups,
    summary: {
      photoCount,
      bytes: visibleBytes,
      missingCount,
      storedBytes,
      unlinkedBytes,
      backupEstimate,
    },
  };
}
