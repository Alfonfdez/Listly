import { useCallback, useMemo } from 'react';
import { CommonActions, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { MERGE_NOTICE, ROUTES, type IconName, type NavigationProp, type RootStackParamList } from '../constants/types';
import type { ListWithCounts } from '../database/types';
import { useApp } from '../context/AppContext';
import { useLabels } from './useLabels';
import { useAmountFormat } from './useAmountFormat';
import { useKeyboardHeight } from './useKeyboardHeight';
import { useListDetailVault } from './useListDetailVault';
import { useListDetailActions } from './useListDetailActions';
import { useListDetailItems } from './useListDetailItems';
import { useItemStore } from './useItemStore';
import { useMergeFlow } from './useMergeFlow';
import { useListDetailItemControls } from './useListDetailItemControls';
import { useListDetailLockSubmit } from './useListDetailLockSubmit';
import { buildListDetailBodyProps } from './listDetailBodyProps';
import { buildListDetailModalProps } from './listDetailModalProps';
import { otherUnlockedLists } from '../utils/listFilters';
import { resolveListDetailActions, resolveListDetailFeedback } from '../utils/listDetailState';
import { parseItemPhotos } from '../utils/itemPhotos';
import { resolveListAmountFormat } from '../utils/numeric';
import type { ListDetailBodyProps } from '../components/ListDetailBody';
import type { ListDetailModalsProps } from '../components/ListDetailModals';
import ListDetailHeader from '../components/ListDetailHeader';

export type ListDetailScreenState =
  | { status: 'notFound' }
  | {
    status: 'locked';
    vaultReady: boolean;
    wrongPassphrase: boolean;
    unlock: (passphrase: string) => Promise<void>;
    removeLock: (passphrase: string) => Promise<void>;
  }
  | { status: 'loading' }
  | {
    status: 'ready';
    bodyProps: ListDetailBodyProps;
    modalProps: ListDetailModalsProps;
  };

/** Route, data, vault, item-control and modal/body prop wiring for ListDetailScreen. */
export function useListDetailScreen(): ListDetailScreenState {
  const route = useRoute<RouteProp<RootStackParamList, 'ListDetail'>>();
  const navigation = useNavigation<NavigationProp<'ListDetail'>>();
  const { listId, notice } = route.params;

  const { lists, itemsByListId, collections, refresh, lockedListIds, ensureListItems, dataVersion } = useApp();
  const globalFormat = useAmountFormat();
  const labels = useLabels();
  const keyboardHeight = useKeyboardHeight();
  const keyboardOpen = keyboardHeight > 0;

  const list = useMemo(() => lists.find(l => l.id === listId), [lists, listId]);
  const listFormat = useMemo(
    () => resolveListAmountFormat(list, globalFormat),
    [list, globalFormat],
  );
  const locked = lockedListIds.has(listId);
  const { vault, vaultReady, unlock, removeLock, lockList, changePassphrase } = useListDetailVault(listId, refresh);
  const actions = useListDetailActions({ list, listId, collections, refresh, navigation, vaultReady });
  const {
    passphraseChanged,
    markPassphraseChanged,
    moveNotice,
    openLock,
    setLockModalVisible,
    setActionsMenuVisible,
  } = actions;

  const { repoItems, itemsReady } = useListDetailItems({
    listId,
    itemsByListId,
    ensureListItems,
    dataVersion,
  });
  const store = useItemStore({ listId, repoItems, refresh, vault });
  const items = store.items;
  const hasPhotos = useMemo(() => items.some(i => parseItemPhotos(i.pictures).length > 0), [items]);
  const unlockedLists = useMemo(
    () => otherUnlockedLists(lists, listId, lockedListIds),
    [lists, listId, lockedListIds],
  );
  const hasOtherLists = unlockedLists.length > 0;

  const merge = useMergeFlow({
    list,
    refresh,
    onMerged: useCallback(
      (target: ListWithCounts) => {
        navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [
              { name: ROUTES.Home },
              { name: ROUTES.ListDetail, params: { listId: target.id, notice: MERGE_NOTICE } },
            ],
          }),
        );
      },
      [navigation],
    ),
  });

  const {
    searchActive,
    query,
    setQuery,
    closeSearch,
    select,
    selectMode,
    selectedIds,
    toggleSelectAll,
    exitSelectMode,
    openDeleteConfirm,
    existingNames,
    handleDragEnd,
    sort,
    sortLabel,
    sortActive,
    sortDirection,
    openSortModal,
    displayItems,
    selectableItemIds,
    itemsScrollRef,
    handleItemsScroll,
    handleItemsLayout,
    handleItemsContentSize,
    clipboard,
    copiedAction,
    copiedToName,
    copyList,
    mergeNoticeVisible,
    editing,
    batch,
    openClearCompleted,
    completeAll,
    uncompleteAll,
    numeric,
    done,
    total,
    pct,
    countPercentText,
    valueProgress,
    handleAdded,
    renderItem,
    noResults,
  } = useListDetailItemControls({
    list,
    items,
    store,
    refresh,
    navigation,
    listFormat,
    locked,
    keyboardOpen,
    notice,
  });

  const submitLock = useListDetailLockSubmit({
    locked,
    changePassphrase,
    lockList,
    setLockModalVisible,
    markPassphraseChanged,
    refresh,
  });

  if (!list) {
    return { status: 'notFound' };
  }

  if (locked && !vault.unlocked) {
    return {
      status: 'locked',
      vaultReady,
      wrongPassphrase: vault.wrongPassphrase,
      unlock,
      removeLock,
    };
  }

  if (!itemsReady) {
    return { status: 'loading' };
  }

  const { canMove, canCopyToList, canMerge } = resolveListDetailActions({
    list,
    locked,
    collectionsCount: collections.length,
    itemsCount: items.length,
    hasOtherLists,
  });
  const feedbackNotice = resolveListDetailFeedback({
    moveNotice,
    mergeNotice: mergeNoticeVisible ? labels.list_merged(list.name) : undefined,
    passphraseChangedNotice: passphraseChanged ? labels.vault_passphrase_changed : undefined,
  });
  const modalProps = buildListDetailModalProps({
    list,
    collections,
    unlockedLists,
    numeric,
    locked,
    hasPhotos,
    amountFormat: listFormat,
    done,
    canMove,
    canCopyToList,
    canMerge,
    actions,
    merge,
    select,
    editing,
    sort,
    clipboard,
    batch,
    submitLock,
  });

  const header = (
    <ListDetailHeader
      list={list}
      done={done}
      total={total}
      pct={pct}
      countPercentText={countPercentText}
      valueProgress={valueProgress}
      copiedAction={copiedAction}
      copiedToName={copiedToName}
      notice={feedbackNotice}
      keyboardOpen={keyboardOpen}
      locked={locked}
      hasItems={items.length > 0}
      onEdit={() => navigation.navigate(ROUTES.EditList, { listId })}
      onCopyNames={() => copyList(false)}
      onCopyNotes={() => copyList(true)}
      onLock={openLock}
      onMore={() => setActionsMenuVisible(true)}
    />
  );

  const bodyProps = buildListDetailBodyProps({
    keyboardOpen,
    keyboardHeight,
    searchActive,
    selectMode,
    query,
    setQuery,
    closeSearch,
    header,
    itemCount: items.length,
    noResults,
    sortLabel,
    sortActive,
    sortDirection,
    done,
    total,
    openSortModal,
    completeAll,
    uncompleteAll,
    openClearCompleted,
    selectableItemIds,
    selectedIds,
    toggleSelectAll,
    displayItems,
    renderItem,
    onDragEnd: handleDragEnd,
    listIcon: list.icon as IconName,
    scrollRef: itemsScrollRef,
    onContentSizeChange: handleItemsContentSize,
    onScroll: handleItemsScroll,
    onLayout: handleItemsLayout,
    listId,
    existingNames,
    numeric,
    locked,
    listFormat,
    onAdded: handleAdded,
    onSubmitOverride: store.add,
    onOpenDeleteConfirm: openDeleteConfirm,
    onExitSelectMode: exitSelectMode,
    labels,
  });

  return { status: 'ready', bodyProps, modalProps };
}
