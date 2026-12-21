import { describe, expect, it, vi } from 'vitest';
import { columnCount, moveActionsForIndex, resolveListsSectionState } from '../../src/utils/listsSection';
import { LIST_VIEW_MODES } from '../../src/constants/types';

describe('listsSection', () => {
  it('returns undefined when reordering is disabled or the index is missing', () => {
    const onMove = vi.fn();
    expect(moveActionsForIndex(0, 3, false, onMove)).toBeUndefined();
    expect(moveActionsForIndex(undefined, 3, true, onMove)).toBeUndefined();
  });

  it('exposes both move actions for a middle item', () => {
    const actions = moveActionsForIndex(1, 3, true, vi.fn());
    expect(actions?.up).toBeTypeOf('function');
    expect(actions?.down).toBeTypeOf('function');
  });

  it('omits the boundary action for the first and last item', () => {
    const first = moveActionsForIndex(0, 3, true, vi.fn());
    expect(first?.up).toBeUndefined();
    expect(first?.down).toBeTypeOf('function');

    const last = moveActionsForIndex(2, 3, true, vi.fn());
    expect(last?.up).toBeTypeOf('function');
    expect(last?.down).toBeUndefined();
  });

  it('forwards the move delta from the callbacks', () => {
    const onMove = vi.fn();
    const actions = moveActionsForIndex(1, 3, true, onMove);
    actions?.up?.();
    actions?.down?.();
    expect(onMove).toHaveBeenNthCalledWith(1, -1);
    expect(onMove).toHaveBeenNthCalledWith(2, 1);
  });

  it('returns empty move actions for a single-item section', () => {
    const actions = moveActionsForIndex(0, 1, true, vi.fn());
    expect(actions).toEqual({ up: undefined, down: undefined });
  });
});

describe('resolveListsSectionState', () => {
  it('shows both sections and titles in Home mode', () => {
    const state = resolveListsSectionState({
      mode: LIST_VIEW_MODES.home,
      collectionsCount: 2,
      listsCount: 3,
      selectMode: false,
      searching: false,
    });

    expect(state).toMatchObject({
      showCollectionsSection: true,
      showCollectionsTitle: true,
      showListsSection: true,
      showListsTitle: true,
      hasContent: true,
    });
  });

  it('shows only collections in Collections mode without Home titles', () => {
    const state = resolveListsSectionState({
      mode: LIST_VIEW_MODES.collections,
      collectionsCount: 1,
      listsCount: 2,
      selectMode: false,
      searching: false,
    });

    expect(state).toMatchObject({
      showCollectionsSection: true,
      showCollectionsTitle: false,
      showListsSection: false,
      showListsTitle: false,
      hasContent: true,
    });
  });

  it('shows only lists in collection detail mode', () => {
    const state = resolveListsSectionState({
      mode: LIST_VIEW_MODES.collection,
      collectionsCount: 2,
      listsCount: 1,
      selectMode: false,
      searching: false,
    });

    expect(state).toMatchObject({
      showCollectionsSection: false,
      showCollectionsTitle: false,
      showListsSection: true,
      showListsTitle: false,
      hasContent: true,
    });
  });

  it('hides sections and titles when the mode or counts leave no content', () => {
    const homeEmpty = resolveListsSectionState({
      mode: LIST_VIEW_MODES.home,
      collectionsCount: 0,
      listsCount: 0,
      selectMode: false,
      searching: false,
    });
    expect(homeEmpty).toMatchObject({
      showCollectionsSection: false,
      showCollectionsTitle: false,
      showListsSection: false,
      showListsTitle: false,
      hasContent: false,
    });

    const listsEmpty = resolveListsSectionState({
      mode: LIST_VIEW_MODES.lists,
      collectionsCount: 2,
      listsCount: 0,
      selectMode: false,
      searching: false,
    });
    expect(listsEmpty).toMatchObject({
      showCollectionsSection: false,
      showListsSection: false,
      hasContent: false,
    });

    const listsVisible = resolveListsSectionState({
      mode: LIST_VIEW_MODES.lists,
      collectionsCount: 2,
      listsCount: 2,
      selectMode: false,
      searching: false,
    });
    expect(listsVisible).toMatchObject({
      showCollectionsSection: false,
      showCollectionsTitle: false,
      showListsSection: true,
      showListsTitle: false,
      hasContent: true,
    });
  });

  it('applies reorder, mode and select/search gating rules', () => {
    const homeOne = resolveListsSectionState({
      mode: LIST_VIEW_MODES.home,
      collectionsCount: 1,
      listsCount: 1,
      selectMode: false,
      searching: false,
    });
    expect(homeOne.canReorderLists).toBe(false);
    expect(homeOne.canReorderCollections).toBe(false);
    expect(homeOne.sortEnabled).toBe(false);

    const collectionOne = resolveListsSectionState({
      mode: LIST_VIEW_MODES.collection,
      collectionsCount: 1,
      listsCount: 1,
      selectMode: false,
      searching: false,
    });
    expect(collectionOne.sortEnabled).toBe(false);

    const listsTwo = resolveListsSectionState({
      mode: LIST_VIEW_MODES.lists,
      collectionsCount: 1,
      listsCount: 2,
      selectMode: false,
      searching: false,
    });
    expect(listsTwo.canReorderLists).toBe(true);
    expect(listsTwo.canReorderCollections).toBe(false);
    expect(listsTwo.sortEnabled).toBe(true);

    const listsOne = resolveListsSectionState({
      mode: LIST_VIEW_MODES.lists,
      collectionsCount: 1,
      listsCount: 1,
      selectMode: false,
      searching: false,
    });
    expect(listsOne.sortEnabled).toBe(false);

    const selected = resolveListsSectionState({
      mode: LIST_VIEW_MODES.home,
      collectionsCount: 2,
      listsCount: 2,
      selectMode: true,
      searching: false,
    });
    expect(selected.canReorderLists).toBe(false);
    expect(selected.canReorderCollections).toBe(false);
    expect(selected.sortEnabled).toBe(false);

    const searched = resolveListsSectionState({
      mode: LIST_VIEW_MODES.home,
      collectionsCount: 2,
      listsCount: 2,
      selectMode: false,
      searching: true,
    });
    expect(searched.canReorderLists).toBe(false);
    expect(searched.canReorderCollections).toBe(false);
    expect(searched.sortEnabled).toBe(false);
  });
});

describe('columnCount', () => {
  it('uses two columns on narrow screens', () => {
    expect(columnCount(320)).toBe(2);
  });

  it('switches from two to three columns at 600', () => {
    expect(columnCount(599)).toBe(2);
    expect(columnCount(600)).toBe(3);
  });

  it('stays at three columns below the wide breakpoint', () => {
    expect(columnCount(601)).toBe(3);
    expect(columnCount(899)).toBe(3);
  });

  it('switches from three to four columns at 900', () => {
    expect(columnCount(899)).toBe(3);
    expect(columnCount(900)).toBe(4);
  });

  it('uses four columns above the wide breakpoint', () => {
    expect(columnCount(901)).toBe(4);
    expect(columnCount(1200)).toBe(4);
  });
});
