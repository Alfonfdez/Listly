import type { Collection, Item, List } from '../database/types';
import { MAX_BACKUP_BYTES } from '../constants/types';
import { parseItemPhotos, type StoredPhotoFile } from './itemPhotos';
import { parsePhotoFilePath } from './photoUri';

export interface PhotoOwner {
  listId: number;
  listName: string;
  itemId: number;
  itemName: string;
}

export interface PhotoEntry {
  uri: string;
  bytes: number;
  missing: boolean;
  /** Distinct items that reference this photo (content-addressed files are shared). */
  sharedWith: number;
  /** The items (with their list) that reference this photo. */
  owners: PhotoOwner[];
}

export interface PhotoItem {
  id: number;
  name: string;
  position: number;
  bytes: number;
  photos: PhotoEntry[];
}

export interface PhotoGroup {
  id: number;
  name: string;
  color: string;
  icon: string;
  /** Owning collection, or null for a standalone list. */
  collectionId: number | null;
  bytes: number;
  photoCount: number;
  items: PhotoItem[];
}

export interface PhotoSummary {
  photoCount: number;
  bytes: number;
  missingCount: number;
  storedBytes: number;
  unlinkedBytes: number;
  backupEstimate: number;
}

export interface PhotoLibrary {
  groups: PhotoGroup[];
  summary: PhotoSummary;
}

export interface BuildPhotoLibraryInput {
  items: Pick<Item, 'id' | 'list_id' | 'name' | 'position' | 'pictures'>[];
  lists: Pick<List, 'id' | 'name' | 'color' | 'icon' | 'collection_id'>[];
  files: StoredPhotoFile[];
  web: boolean;
}

/** Decoded byte size of a base64 `data:` URI (0 when it is not one). */
export function dataUriBytes(uri: string): number {
  const comma = uri.indexOf(',');
  if (comma < 0 || !uri.slice(0, comma).includes(';base64')) return 0;
  const base64 = uri.slice(comma + 1).replace(/\s/g, '');
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

function photoEntry(
  uri: string,
  filesByName: ReadonlyMap<string, number>,
  web: boolean,
  owners: PhotoOwner[],
): PhotoEntry {
  if (uri.startsWith('data:')) {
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
 * Builds the cross-list photo library: items grouped by list, per-photo sizes,
 * missing references, the size that has no visible owner (locked-list photos or
 * orphans) and the estimated embedded-backup size.
 */
export function buildPhotoLibrary({ items, lists, files, web }: BuildPhotoLibraryInput): PhotoLibrary {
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
    group.bytes += bytes;
    group.photoCount += photos.filter(photo => !photo.missing).length;
  }

  const groups = lists
    .map(list => groupsById.get(list.id))
    .filter((group): group is PhotoGroup => group !== undefined)
    .map(group => ({
      ...group,
      items: [...group.items].sort((a, b) => a.position - b.position || a.id - b.id),
    }));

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

  return {
    groups,
    summary: {
      photoCount,
      bytes: visibleBytes,
      missingCount,
      storedBytes,
      unlinkedBytes,
      // Base64 grows 4/3; the per-entry overhead covers names and JSON syntax.
      backupEstimate: Math.ceil((storedBytes * 4) / 3) + 4096 + unique.size * 40,
    },
  };
}

export function visiblePhotoUris(groups: readonly PhotoGroup[]): string[] {
  const uris: string[] = [];
  const seen = new Set<string>();
  for (const group of groups) {
    for (const item of group.items) {
      for (const photo of item.photos) {
        if (!photo.missing && !seen.has(photo.uri)) {
          seen.add(photo.uri);
          uris.push(photo.uri);
        }
      }
    }
  }
  return uris;
}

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
    return [{
      ...group,
      items,
      bytes: items.reduce((sum, item) => sum + item.bytes, 0),
      photoCount: items.reduce(
        (sum, item) => sum + item.photos.filter(photo => !photo.missing).length,
        0,
      ),
    }];
  });
}

export interface PhotoCollectionGroup {
  id: number;
  name: string;
  color: string;
  icon: string;
  lists: PhotoGroup[];
  bytes: number;
  photoCount: number;
}

export interface PhotoCollectionBands {
  collections: PhotoCollectionGroup[];
  standalone: PhotoGroup[];
}

/**
 * Lifts the flat list groups into their collections, preserving the list order
 * inside each band and the collection order. Lists without a collection (or a
 * deleted one) stay in `standalone`.
 */
export function groupPhotoGroupsByCollection(
  groups: readonly PhotoGroup[],
  collections: readonly Pick<Collection, 'id' | 'name' | 'color' | 'icon'>[],
): PhotoCollectionBands {
  const byId = new Map(collections.map(collection => [collection.id, collection]));
  const listsByCollection = new Map<number, PhotoGroup[]>();
  const standalone: PhotoGroup[] = [];

  for (const group of groups) {
    if (group.collectionId !== null && byId.has(group.collectionId)) {
      const lists = listsByCollection.get(group.collectionId);
      if (lists) lists.push(group);
      else listsByCollection.set(group.collectionId, [group]);
    } else {
      standalone.push(group);
    }
  }

  const bands = collections.flatMap(collection => {
    const lists = listsByCollection.get(collection.id);
    if (!lists || lists.length === 0) return [];
    return [{
      id: collection.id,
      name: collection.name,
      color: collection.color,
      icon: collection.icon,
      lists,
      bytes: lists.reduce((sum, list) => sum + list.bytes, 0),
      photoCount: lists.reduce((sum, list) => sum + list.photoCount, 0),
    }];
  });

  return { collections: bands, standalone };
}

/** Backup bar percentage (0-100), clamped for display. */
export function backupPercent(estimate: number, cap = MAX_BACKUP_BYTES): number {
  if (!Number.isFinite(estimate) || cap <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((estimate / cap) * 100)));
}
