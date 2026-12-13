import type { Collection, Item, List } from '../database/types';
import { MAX_BACKUP_BYTES } from '../constants/types';
import { parseItemPhotos, type StoredPhotoFile } from './itemPhotos';
import { dataUriPayload, parsePhotoFilePath } from './photoUri';
import {
  BACKUP_JSON_OVERHEAD_BYTES,
  base64DecodedBytes,
  estimateBackupBytes,
  utf8ByteLength,
} from './byteSize';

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
  /** Bytes of the photos this item shows (each referenced once). */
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
  /** Distinct files behind its items: a shared URI counts once. */
  bytes: number;
  /** Distinct visible photos behind its items. */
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
  /** UTF-8 byte length of the backup JSON base, when available. */
  baseBytes?: number;
}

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
 * Distinct files behind these items: a shared URI counts once, a missing file
 * weighs 0 bytes and is not counted as a photo.
 */
function itemTotals(items: readonly PhotoItem[]): { bytes: number; photoCount: number } {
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
 * Byte length of a string once JSON.stringify has quoted/escaped it, without
 * allocating the escaped copy.
 */
function jsonEscapedByteLength(value: string): number {
  let extra = 0;
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    if (char === '"' || char === '\\' || char === '\b' || char === '\f' || char === '\n' || char === '\r' || char === '\t') {
      extra += 1;
    } else if (code < 0x20) {
      extra += 5; // \u00XX instead of one raw byte
    }
  }
  return utf8ByteLength(value) + extra;
}

/**
 * UTF-8 size of the backup JSON base. The item photo payloads are replaced by
 * an empty placeholder while serializing the metadata, then their escaped
 * lengths are added back, so a large base64 library is never copied into
 * another string.
 */
export function estimateBackupBaseBytes<T extends { pictures: string | null }>(
  items: readonly T[],
  lists: readonly unknown[],
): number {
  const metadata = items.map(item => ({
    ...item,
    pictures: item.pictures ? '' : null,
  }));
  const payloadBytes = items.reduce(
    (sum, item) => sum + (item.pictures ? jsonEscapedByteLength(item.pictures) : 0),
    0,
  );
  return utf8ByteLength(JSON.stringify({ items: metadata, lists })) + payloadBytes;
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

export interface PhotoCollectionGroup {
  id: number;
  name: string;
  color: string;
  icon: string;
  lists: PhotoGroup[];
  /** Distinct files behind its lists: a shared URI counts once. */
  bytes: number;
  /** Distinct visible photos behind its lists. */
  photoCount: number;
}

export interface PhotoCollectionBands {
  collections: PhotoCollectionGroup[];
  standalone: PhotoGroup[];
}

/** One renderable card: a collection with its lists, or the standalone lists. */
export interface PhotoCard {
  key: string;
  collection: PhotoCollectionGroup | null;
  lists: PhotoGroup[];
}

const COLLECTION_CARD_KEY = 'collection-';
const STANDALONE_CARD_KEY = 'standalone';

/** Turns the collection bands into the list of cards the screen renders. */
export function photoCards(bands: PhotoCollectionBands): PhotoCard[] {
  const cards: PhotoCard[] = bands.collections.map(band => ({
    key: `${COLLECTION_CARD_KEY}${band.id}`,
    collection: band,
    lists: band.lists,
  }));
  if (bands.standalone.length > 0) {
    cards.push({ key: STANDALONE_CARD_KEY, collection: null, lists: bands.standalone });
  }
  return cards;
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
    const totals = itemTotals(lists.flatMap(list => list.items));
    return [{
      id: collection.id,
      name: collection.name,
      color: collection.color,
      icon: collection.icon,
      lists,
      bytes: totals.bytes,
      photoCount: totals.photoCount,
    }];
  });

  return { collections: bands, standalone };
}

/** Backup bar percentage (0-100), clamped for display. */
export function backupPercent(estimate: number, cap = MAX_BACKUP_BYTES): number {
  if (!Number.isFinite(estimate) || cap <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((estimate / cap) * 100)));
}
