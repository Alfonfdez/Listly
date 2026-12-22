import type { UnlockedItems, VaultItemRecord } from '../database/repositories/vaultRepo';
import { isAppPhotoUri, parseItemPhotos } from './itemPhotos';
import { isOn, toFlag } from './flags';

export interface VaultItemData {
  name: string;
  note: string | null;
  pictures: string | null;
  amount_minor: number | null;
  quantity: number;
}

export type VaultItemUpdate = Partial<Omit<VaultItemRecord, 'id' | 'list_id' | 'created_at'>>;

/** Appends a new unlocked-vault row with a negative temp id and the next position. */
export function addVaultItem(
  current: UnlockedItems,
  listId: number,
  data: VaultItemData,
  stamp: string,
): { items: UnlockedItems; item: VaultItemRecord } {
  // Temp ids stay negative so they never collide with SQLite (positive)
  // ids; derive each new id below the smallest existing one so a fresh
  // session cannot reuse an id already persisted in the vault.
  const id = current.reduce((min, item) => Math.min(min, item.id), 0) - 1;
  const item: VaultItemRecord = {
    id,
    list_id: listId,
    name: data.name,
    checked: toFlag(false),
    note: data.note,
    pictures: data.pictures,
    position: current.reduce((max, i) => Math.max(max, i.position), -1) + 1,
    created_at: stamp,
    updated_at: stamp,
    amount_minor: data.amount_minor,
    quantity: data.quantity,
  };
  return { items: [...current, item], item };
}

export function updateVaultItem(
  current: UnlockedItems,
  id: number,
  data: VaultItemUpdate,
  stamp: string,
): UnlockedItems {
  return current.map(item =>
    item.id === id ? { ...item, ...data, updated_at: stamp } : item);
}

export function removeVaultItem(current: UnlockedItems, id: number): UnlockedItems {
  return current.filter(item => item.id !== id);
}

export function removeVaultItems(current: UnlockedItems, ids: readonly number[]): UnlockedItems {
  return current.filter(item => !ids.includes(item.id));
}

export function toggleVaultItem(current: UnlockedItems, id: number, stamp: string): UnlockedItems {
  return current.map(item =>
    item.id === id
      ? { ...item, checked: toFlag(!isOn(item.checked)), updated_at: stamp }
      : item);
}

export function setVaultAllChecked(
  current: UnlockedItems,
  checked: boolean,
  stamp: string,
): UnlockedItems {
  const flag = toFlag(checked);
  return current.map(item => ({ ...item, checked: flag, updated_at: stamp }));
}

export function removeCompletedVaultItems(current: UnlockedItems): UnlockedItems {
  return current.filter(item => !isOn(item.checked));
}

/**
 * App-owned photo files released by deleting vault items: URIs from the
 * removed rows that no remaining row in the same unlocked vault still uses.
 * Data URIs and non-app paths are ignored.
 */
export function releasedVaultPhotos(
  removed: readonly VaultItemRecord[],
  remaining: readonly VaultItemRecord[],
): string[] {
  const remainingUris = new Set<string>();
  for (const item of remaining) {
    for (const uri of parseItemPhotos(item.pictures)) remainingUris.add(uri);
  }
  const released = new Set<string>();
  for (const item of removed) {
    for (const uri of parseItemPhotos(item.pictures)) {
      if (isAppPhotoUri(uri) && !remainingUris.has(uri)) released.add(uri);
    }
  }
  return [...released];
}

export function reorderVaultItems(
  current: UnlockedItems,
  orderedIds: readonly number[],
  stamp: string,
): UnlockedItems {
  const byId = new Map(current.map(item => [item.id, item]));
  const ordered = orderedIds
    .map((id, index) => {
      const item = byId.get(id);
      return item ? { ...item, position: index, updated_at: stamp } : null;
    })
    .filter((item): item is VaultItemRecord => item !== null);
  // Never drop rows the caller did not mention: only the given ids get a
  // new position, like `itemRepo.reorder`.
  const seen = new Set(orderedIds);
  const rest = current.filter(item => !seen.has(item.id));
  return [...ordered, ...rest];
}
