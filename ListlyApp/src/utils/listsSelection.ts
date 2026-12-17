import { everyInSet } from './set';

export type ListsDeleteIntent = 'list' | 'collection' | 'combined';

export function resolveListsDeleteIntent({
  selectedCollectionCount,
  selectedCollectionsHaveLists,
}: {
  selectedCollectionCount: number;
  selectedCollectionsHaveLists: boolean;
}): ListsDeleteIntent {
  if (selectedCollectionCount === 0) return 'list';
  return selectedCollectionsHaveLists ? 'collection' : 'combined';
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
