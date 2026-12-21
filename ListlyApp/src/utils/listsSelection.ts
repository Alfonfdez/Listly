import { everyInSet } from './set';

export const LISTS_DELETE_INTENTS = {
  list: 'list',
  collection: 'collection',
  combined: 'combined',
} as const;

export type ListsDeleteIntent = (typeof LISTS_DELETE_INTENTS)[keyof typeof LISTS_DELETE_INTENTS];

export function resolveListsDeleteIntent({
  selectedCollectionCount,
  selectedCollectionsHaveLists,
}: {
  selectedCollectionCount: number;
  selectedCollectionsHaveLists: boolean;
}): ListsDeleteIntent {
  if (selectedCollectionCount === 0) return LISTS_DELETE_INTENTS.list;
  return selectedCollectionsHaveLists
    ? LISTS_DELETE_INTENTS.collection
    : LISTS_DELETE_INTENTS.combined;
}

export function isSelectAllClear({
  selectedIds,
  selectedCollectionIds,
  listIds,
  collectionIds,
}: {
  selectedIds: ReadonlySet<number>;
  selectedCollectionIds: ReadonlySet<number>;
  listIds: readonly number[];
  collectionIds: readonly number[];
}): boolean {
  const hasSelection = listIds.length > 0 || collectionIds.length > 0;
  return hasSelection
    && everyInSet(selectedIds, listIds)
    && everyInSet(selectedCollectionIds, collectionIds);
}
