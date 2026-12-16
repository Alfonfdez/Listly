import type { ListWithCounts } from '../database/types';

export interface ListDetailActions {
  canMove: boolean;
  canCopyToList: boolean;
  canMerge: boolean;
}

/** Available list-detail actions for the current list contents and lock state. */
export function resolveListDetailActions({
  list,
  locked,
  collectionsCount,
  itemsCount,
  hasOtherLists,
}: {
  list: Pick<ListWithCounts, 'collection_id' | 'total'> | undefined;
  locked: boolean;
  collectionsCount: number;
  itemsCount: number;
  hasOtherLists: boolean;
}): ListDetailActions {
  return {
    canMove: collectionsCount > 0 || list?.collection_id != null,
    canCopyToList: !locked && itemsCount > 0 && hasOtherLists,
    canMerge: !!list && !locked && (list.total ?? 0) > 0 && hasOtherLists,
  };
}

/** Header/list feedback precedence: move, merge, then passphrase change. */
export function resolveListDetailFeedback({
  moveNotice,
  mergeNotice,
  passphraseChangedNotice,
}: {
  moveNotice?: string | null;
  mergeNotice?: string | null;
  passphraseChangedNotice?: string | null;
}): string | undefined {
  return moveNotice ?? mergeNotice ?? passphraseChangedNotice ?? undefined;
}
