import { describe, expect, it, vi } from 'vitest';
import { CommonActions } from '@react-navigation/native';
import {
  resetToMergedList,
  resolveListDetailActions,
  resolveListDetailFeedback,
} from '../../src/utils/listDetailState';
import { MERGE_NOTICE, ROUTES, type NavigationProp } from '../../src/constants/types';
import type { ListWithCounts } from '../../src/database/types';

type DetailList = Pick<ListWithCounts, 'collection_id' | 'total'>;

function list(collectionId: number | null = null, total: number = 0): DetailList {
  return { collection_id: collectionId, total };
}

describe('resolveListDetailActions', () => {
  it('allows moving with collections, inside a collection, or not at all', () => {
    expect(resolveListDetailActions({
      list: list(null),
      locked: false,
      collectionsCount: 2,
      itemsCount: 0,
      hasOtherLists: false,
    }).canMove).toBe(true);

    expect(resolveListDetailActions({
      list: list(4),
      locked: false,
      collectionsCount: 0,
      itemsCount: 0,
      hasOtherLists: false,
    }).canMove).toBe(true);

    expect(resolveListDetailActions({
      list: list(null),
      locked: false,
      collectionsCount: 0,
      itemsCount: 0,
      hasOtherLists: false,
    }).canMove).toBe(false);
  });

  it('allows copying only when unlocked, non-empty and another list exists', () => {
    const base = {
      list: list(),
      locked: false,
      collectionsCount: 0,
      itemsCount: 1,
      hasOtherLists: true,
    };
    expect(resolveListDetailActions(base).canCopyToList).toBe(true);
    expect(resolveListDetailActions({ ...base, locked: true }).canCopyToList).toBe(false);
    expect(resolveListDetailActions({ ...base, itemsCount: 0 }).canCopyToList).toBe(false);
    expect(resolveListDetailActions({ ...base, hasOtherLists: false }).canCopyToList).toBe(false);
  });

  it('allows merging only with a positive total, unlocked and another list', () => {
    const base = {
      list: list(null, 3),
      locked: false,
      collectionsCount: 0,
      itemsCount: 0,
      hasOtherLists: true,
    };
    expect(resolveListDetailActions(base).canMerge).toBe(true);
    expect(resolveListDetailActions({ ...base, list: list(null, 0) }).canMerge).toBe(false);
    expect(resolveListDetailActions({ ...base, locked: true }).canMerge).toBe(false);
    expect(resolveListDetailActions({ ...base, hasOtherLists: false }).canMerge).toBe(false);
    expect(resolveListDetailActions({ ...base, list: undefined }).canMerge).toBe(false);
  });

  it('keeps move available while blocking copy and merge on a locked list', () => {
    const actions = resolveListDetailActions({
      list: list(2, 5),
      locked: true,
      collectionsCount: 1,
      itemsCount: 4,
      hasOtherLists: true,
    });
    expect(actions).toEqual({
      canMove: true,
      canCopyToList: false,
      canMerge: false,
    });
  });
});

describe('resolveListDetailFeedback', () => {
  it('prefers move, then merge, then passphrase change notices', () => {
    expect(resolveListDetailFeedback({
      moveNotice: 'Moved',
      mergeNotice: 'Merged',
      passphraseChangedNotice: 'Changed',
    })).toBe('Moved');
    expect(resolveListDetailFeedback({
      mergeNotice: 'Merged',
      passphraseChangedNotice: 'Changed',
    })).toBe('Merged');
    expect(resolveListDetailFeedback({
      passphraseChangedNotice: 'Changed',
    })).toBe('Changed');
    expect(resolveListDetailFeedback({})).toBeUndefined();
  });
});

describe('resetToMergedList', () => {
  it('resets the stack to Home and the merged list with its notice', () => {
    const dispatch = vi.fn();
    const navigation = { dispatch } as unknown as NavigationProp<'ListDetail'>;

    resetToMergedList(navigation, 42);

    expect(dispatch).toHaveBeenCalledWith(
      CommonActions.reset({
        index: 1,
        routes: [
          { name: ROUTES.Home },
          { name: ROUTES.ListDetail, params: { listId: 42, notice: MERGE_NOTICE } },
        ],
      }),
    );
  });
});
