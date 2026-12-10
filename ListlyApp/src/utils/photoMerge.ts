import { ERROR_SCOPE, logError } from './errors';
import {
  appPhotoUri,
  itemPhotoFileName,
  listStoredPhotoFiles,
  readStoredPhotoBase64,
  storedPhotoExists,
  writeStoredPhotoBase64,
} from './itemPhotos';
import { isWeb } from './platform';
import { platformCrypto } from './vaultCrypto';

export interface HashedPhotoFile {
  name: string;
  hash: string;
  size: number;
}

export interface DuplicatePhotoGroup {
  hash: string;
  /** Preferred content-addressed name for this group. */
  canonicalName: string;
  /** Every file in the group (the canonical one may not exist yet). */
  names: string[];
  /** Bytes of the files that will be removed once the refs are repointed. */
  freedBytes: number;
}

export interface PreparedPhotoMerge {
  /** Old photo URI -> canonical photo URI. */
  mapping: Map<string, string>;
  files: number;
  freedBytes: number;
}

/**
 * Groups stored files by content hash. Only groups with more than one file are
 * duplicates. When a file already has the canonical name it is kept; otherwise
 * the first file is copied to the canonical name and every file is repointed.
 */
export function duplicatePhotoGroups(files: HashedPhotoFile[]): DuplicatePhotoGroup[] {
  const byHash = new Map<string, HashedPhotoFile[]>();
  for (const file of files) {
    const group = byHash.get(file.hash);
    if (group) group.push(file);
    else byHash.set(file.hash, [file]);
  }

  const groups: DuplicatePhotoGroup[] = [];
  for (const [hash, group] of byHash) {
    if (group.length < 2) continue;
    const canonicalName = itemPhotoFileName(hash);
    const source = group.find(file => file.name === canonicalName) ?? group[0];
    const removed = group.filter(file => file !== source);
    groups.push({
      hash,
      canonicalName,
      names: group.map(file => file.name),
      freedBytes: removed.reduce((sum, file) => sum + file.size, 0),
    });
  }
  return groups.sort((a, b) => a.hash.localeCompare(b.hash));
}

/** Old URI -> canonical URI for every duplicate file. */
export function photoMergeMapping(groups: DuplicatePhotoGroup[]): Map<string, string> {
  const mapping = new Map<string, string>();
  for (const group of groups) {
    const canonicalUri = appPhotoUri(group.canonicalName);
    for (const name of group.names) {
      if (name !== group.canonicalName) mapping.set(appPhotoUri(name), canonicalUri);
    }
  }
  return mapping;
}

/** Reads and hashes stored files, skipping sizes that cannot be duplicates. */
export async function scanPhotoDuplicates(): Promise<DuplicatePhotoGroup[]> {
  if (isWeb) return [];
  const files = listStoredPhotoFiles();
  if (files.length < 2) return [];
  // Identical bytes always have the same size; only hash same-size candidates.
  const bySize = new Map<number, typeof files>();
  for (const file of files) {
    const group = bySize.get(file.size);
    if (group) group.push(file);
    else bySize.set(file.size, [file]);
  }
  const candidates = [...bySize.values()]
    .filter(group => group.length > 1)
    .flat();
  if (candidates.length < 2) return [];

  const hashed: HashedPhotoFile[] = [];
  for (const file of candidates) {
    try {
      const base64 = await readStoredPhotoBase64(file.name);
      hashed.push({ ...file, hash: await platformCrypto.sha256Hex(base64) });
    } catch (error) {
      logError(ERROR_SCOPE.duplicatePhotos, error);
    }
  }
  return duplicatePhotoGroups(hashed);
}

/**
 * Ensures each canonical file exists (copying one duplicate when needed) and
 * returns the URI repoint map plus what the merge will free.
 */
export async function preparePhotoMerge(groups: DuplicatePhotoGroup[]): Promise<PreparedPhotoMerge> {
  const mapping = new Map<string, string>();
  let files = 0;
  let freedBytes = 0;
  for (const group of groups) {
    try {
      if (!storedPhotoExists(group.canonicalName)) {
        writeStoredPhotoBase64(group.canonicalName, await readStoredPhotoBase64(group.names[0]));
      }
      for (const name of group.names) {
        if (name === group.canonicalName) continue;
        mapping.set(appPhotoUri(name), appPhotoUri(group.canonicalName));
        files += 1;
      }
      freedBytes += group.freedBytes;
    } catch (error) {
      logError(ERROR_SCOPE.duplicatePhotos, error);
    }
  }
  return { mapping, files, freedBytes };
}
