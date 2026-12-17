import { LIST_VIEW_MODES, type ListViewMode } from '../constants/types';
import { MEDIUM_BREAKPOINT, WIDE_BREAKPOINT } from '../constants/layout';

/** Columns for the responsive collections/lists grid. */
export function columnCount(width: number): number {
  if (width >= WIDE_BREAKPOINT) return 4;
  if (width >= MEDIUM_BREAKPOINT) return 3;
  return 2;
}

export interface MoveActions {
  up?: () => void;
  down?: () => void;
}

/** Builds the up/down accessibility reorder actions for a sortable item at `index`. */
export function moveActionsForIndex(
  index: number | undefined,
  count: number,
  enabled: boolean,
  onMove: (delta: -1 | 1) => void,
): MoveActions | undefined {
  if (!enabled || index === undefined) return undefined;
  return {
    up: index > 0 ? () => onMove(-1) : undefined,
    down: index < count - 1 ? () => onMove(1) : undefined,
  };
}

export interface ListsSectionState {
  inHome: boolean;
  inCollectionDetail: boolean;
  showCollectionsSection: boolean;
  showCollectionsTitle: boolean;
  showListsSection: boolean;
  showListsTitle: boolean;
  hasContent: boolean;
  canReorderLists: boolean;
  canReorderCollections: boolean;
  sortEnabled: boolean;
}

/** Visibility, title, reorder and sort flags for the lists/collections sections. */
export function resolveListsSectionState({
  mode,
  collectionsCount,
  listsCount,
  selectMode,
  searching,
}: {
  mode: ListViewMode;
  collectionsCount: number;
  listsCount: number;
  selectMode: boolean;
  searching: boolean;
}): ListsSectionState {
  const inHome = mode === LIST_VIEW_MODES.home;
  const inCollectionDetail = mode === LIST_VIEW_MODES.collection;
  const showCollectionsSection =
    (inHome || mode === LIST_VIEW_MODES.collections) && collectionsCount > 0;
  const showListsSection = mode !== LIST_VIEW_MODES.collections && listsCount > 0;
  const hasContent = showCollectionsSection || showListsSection;
  const canReorderLists = !selectMode && !searching && listsCount > 1;
  const canReorderCollections = !selectMode && !searching && collectionsCount > 1;
  const sortEnabled =
    !selectMode && !searching && listsCount > (inHome || inCollectionDetail ? 0 : 1);

  return {
    inHome,
    inCollectionDetail,
    showCollectionsSection,
    showCollectionsTitle: inHome && collectionsCount > 0,
    showListsSection,
    showListsTitle: inHome && listsCount > 0,
    hasContent,
    canReorderLists,
    canReorderCollections,
    sortEnabled,
  };
}
