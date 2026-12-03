import type { CollectionWithCounts, ListWithCounts } from '../types';
import { listRepo } from './listRepo';
import { itemRepo } from './itemRepo';
import { collectionRepo } from './collectionRepo';
import { vaultRepo } from './vaultRepo';

export interface AppData {
  lists: ListWithCounts[];
  collections: CollectionWithCounts[];
  listsByCollectionId: Map<number, ListWithCounts[]>;
  baseLists: ListWithCounts[];
  /**
   * Item names per list, only for the global search. Full item rows (and their
   * photos) are loaded per list by the list detail screen on demand.
   */
  itemNamesByListId: Map<number, string[]>;
  lockedListIds: Set<number>;
}

export async function loadAppData(): Promise<AppData> {
  const [lists, itemNames, collections, lockedListIds] = await Promise.all([
    listRepo.withCounts(),
    itemRepo.searchNames(),
    collectionRepo.withCounts(),
    vaultRepo.listIds(),
  ]);

  const itemNamesByListId = new Map<number, string[]>();
  for (const item of itemNames) {
    const existing = itemNamesByListId.get(item.list_id);
    if (existing) {
      existing.push(item.name);
    } else {
      itemNamesByListId.set(item.list_id, [item.name]);
    }
  }

  const listsByCollectionId = new Map<number, ListWithCounts[]>();
  const baseLists: ListWithCounts[] = [];
  for (const list of lists) {
    if (list.collection_id === null) {
      baseLists.push(list);
    } else {
      const existing = listsByCollectionId.get(list.collection_id);
      if (existing) {
        existing.push(list);
      } else {
        listsByCollectionId.set(list.collection_id, [list]);
      }
    }
  }

  return {
    lists,
    itemNamesByListId,
    collections,
    listsByCollectionId,
    baseLists,
    lockedListIds: new Set(lockedListIds),
  };
}
