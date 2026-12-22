import { useEffect, useMemo } from 'react';
import type { NavigationProp } from '../constants/types';
import type { Item } from '../database/types';
import { uniqueNormalizedNames } from '../utils/validation';
import { filterItemsByQuery } from '../utils/search';
import { useScreenSearch } from './useScreenSearch';
import { useSelectMode } from './useSelectMode';
import { useSelectSearchHeader } from './useSelectSearchHeader';

interface Options {
  items: Item[];
  removeMany: (ids: number[]) => Promise<void>;
  refresh: () => Promise<boolean>;
  navigation: NavigationProp<'ListDetail'>;
}

/** Search, selection and filtered-item wiring for list detail item controls. */
export function useListDetailSearchSelection({
  items,
  removeMany,
  refresh,
  navigation,
}: Options) {
  const { searchActive, query, setQuery, openSearch, closeSearch } = useScreenSearch();
  const select = useSelectMode({
    deleteMany: removeMany,
    afterDelete: refresh,
  });
  const {
    selectMode,
    selectedIds,
    toggleItem,
    toggleSelectMode,
    toggleSelectAll,
    exitSelectMode,
    openDeleteConfirm,
    reconcileSelection,
  } = select;

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: closeSearch,
    onSearchToggle: openSearch,
    selectMode,
    visible: items.length > 0,
    showSelect: items.length > 0,
    showSearch: items.length > 0,
    onToggleSelect: toggleSelectMode,
  });

  const existingNames = useMemo(() => uniqueNormalizedNames(items.map(i => i.name)), [items]);
  const filteredItems = useMemo(() => filterItemsByQuery(items, query), [items, query]);

  useEffect(() => {
    if (!selectMode) return;
    reconcileSelection(filteredItems.map(item => item.id));
  }, [selectMode, filteredItems, reconcileSelection]);

  return {
    searchActive,
    query,
    setQuery,
    openSearch,
    closeSearch,
    select,
    selectMode,
    selectedIds,
    toggleItem,
    toggleSelectMode,
    toggleSelectAll,
    exitSelectMode,
    openDeleteConfirm,
    existingNames,
    filteredItems,
  };
}
