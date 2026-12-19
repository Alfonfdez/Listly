import { useCallback, useMemo } from 'react';
import { CommonActions, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { MERGE_NOTICE, ROUTES, type IconName, type NavigationProp, type RootStackParamList } from '../constants/types';
import type { ListWithCounts } from '../database/types';
import { useApp } from '../context/AppContext';
import { useLabels } from '../hooks/useLabels';
import { useAmountFormat } from '../hooks/useAmountFormat';
import { otherUnlockedLists } from '../utils/listFilters';
import { resolveListDetailActions, resolveListDetailFeedback } from '../utils/listDetailState';
import { parseItemPhotos } from '../utils/itemPhotos';
import { resolveListAmountFormat } from '../utils/numeric';
import ScreenShell from '../components/ScreenShell';
import NotFoundScreen from '../components/NotFoundScreen';
import ListDetailBody from '../components/ListDetailBody';
import { buildListDetailBodyProps } from '../hooks/listDetailBodyProps';
import ListDetailHeader from '../components/ListDetailHeader';
import ListDetailModals from '../components/ListDetailModals';
import LoadingIndicator from '../components/LoadingIndicator';
import ListDetailLockGate from '../components/ListDetailLockGate';
import { buildListDetailModalProps } from '../hooks/listDetailModalProps';
import { useListDetailLockSubmit } from '../hooks/useListDetailLockSubmit';
import { useListDetailItemControls } from '../hooks/useListDetailItemControls';
import { useMergeFlow } from '../hooks/useMergeFlow';
import { useListDetailActions } from '../hooks/useListDetailActions';
import { useListDetailVault } from '../hooks/useListDetailVault';
import { useListDetailItems } from '../hooks/useListDetailItems';
import { useItemStore } from '../hooks/useItemStore';
import { useKeyboardHeight } from '../hooks/useKeyboardHeight';

export default function ListDetailScreen() {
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
    return <NotFoundScreen />;
  }

  if (locked && !vault.unlocked) {
    return (
      <ListDetailLockGate
        vaultReady={vaultReady}
        wrongPassphrase={vault.wrongPassphrase}
        onUnlock={unlock}
        onRemoveLock={removeLock}
      />
    );
  }

  if (!itemsReady) {
    return (
      <ScreenShell>
        <LoadingIndicator />
      </ScreenShell>
    );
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

  return (
    <ScreenShell>
      <ListDetailBody {...bodyProps} />

      <ListDetailModals {...modalProps} />
    </ScreenShell>
  );
}
