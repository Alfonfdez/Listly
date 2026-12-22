import type { Item, List } from '../database/types';
import { MAX_BACKUP_BYTES } from '../constants/types';
import type { StoredPhotoFile } from './itemPhotos';
import { clampPercent, PERCENT_MAX } from './percent';

export { buildPhotoLibrary, dataUriBytes, itemTotals } from './photoLibraryBuild';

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

export interface PhotoOwnersTarget {
  photo: PhotoEntry;
  currentItemId: number;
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

/** Backup bar percentage (0-100), clamped for display. */
export function backupPercent(estimate: number, cap = MAX_BACKUP_BYTES): number {
  if (!Number.isFinite(estimate) || cap <= 0) return 0;
  return Math.round(clampPercent((estimate / cap) * PERCENT_MAX));
}
