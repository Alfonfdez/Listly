import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View, type ScrollView } from 'react-native';
import { useAnimatedRef } from 'react-native-reanimated';
import type { SortableGridRenderItem } from 'react-native-sortables';
import { CommonActions, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { LIST_KINDS, MERGE_NOTICE, ROUTES, type IconName, type NavigationProp, type RootStackParamList } from '../constants/types';
import type { Item, ListWithCounts } from '../database/types';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useSelectMode } from '../hooks/useSelectMode';
import { useDragOrder } from '../hooks/useDragOrder';
import { useLabels } from '../hooks/useLabels';
import { useAmountFormat } from '../hooks/useAmountFormat';
import { uniqueNormalizedNames } from '../utils/validation';
import { filterItemsByQuery, searchHidesItem } from '../utils/search';
import { otherUnlockedLists } from '../utils/listFilters';
import { parseItemPhotos } from '../utils/itemPhotos';
import { resolveListAmountFormat } from '../utils/numeric';
import ScreenShell from '../components/ScreenShell';
import NotFoundScreen from '../components/NotFoundScreen';
import ListDetailHeader from '../components/ListDetailHeader';
import BatchToolbar from '../components/BatchToolbar';
import SearchBar from '../components/SearchBar';
import ItemRow from '../components/ItemRow';
import ItemList from '../components/ItemList';
import ListDetailModals from '../components/ListDetailModals';
import ListDetailLockGate from '../components/ListDetailLockGate';
import AddItemBar from '../components/AddItemBar';
import SelectionActionBar from '../components/SelectionActionBar';
import SelectAllRow from '../components/SelectAllRow';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { useItemSort } from '../hooks/useItemSort';
import { useClipboardCopy } from '../hooks/useClipboardCopy';
import { useMergeNotice } from '../hooks/useMergeNotice';
import { useMergeFlow } from '../hooks/useMergeFlow';
import { useItemEditing } from '../hooks/useItemEditing';
import { useBatchItemActions } from '../hooks/useBatchItemActions';
import { useListDetailActions } from '../hooks/useListDetailActions';
import { useListDetailVault } from '../hooks/useListDetailVault';
import { useListDetailProgress } from '../hooks/useListDetailProgress';
import { useItemStore } from '../hooks/useItemStore';
import { useItemScroll } from '../hooks/useItemScroll';
import { useKeyboardHeight } from '../hooks/useKeyboardHeight';
import { ITEM_LIST_EDGE_GAP } from '../constants/layout';
import { listDetailStyles } from './listDetailStyles';

export default function ListDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ListDetail'>>();
  const navigation = useNavigation<NavigationProp<'ListDetail'>>();
  const { listId, notice } = route.params;

  const { lists, itemsByListId, collections, refresh, lockedListIds, ensureListItems, dataVersion } = useApp();
  const { activeColors: c } = useConfig();
  const globalFormat = useAmountFormat();
  const labels = useLabels();
  const keyboardHeight = useKeyboardHeight();
  const keyboardOpen = keyboardHeight > 0;
  // Animated ref to the items scroll container so the sortable grid can
  // auto-scroll while an item is dragged near the top/bottom edge.
  const itemsScrollRef = useAnimatedRef<ScrollView>();

  const list = useMemo(() => lists.find(l => l.id === listId), [lists, listId]);
  const listFormat = useMemo(
    () => resolveListAmountFormat(list, globalFormat),
    [list, globalFormat],
  );
  const locked = lockedListIds.has(listId);
  const { vault, vaultReady, unlock, removeLock, lockList, changePassphrase } = useListDetailVault(listId, refresh);
  const {
    lockModalVisible,
    setLockModalVisible,
    passphraseChanged,
    markPassphraseChanged,
    vaultInfoVisible,
    setVaultInfoVisible,
    movePickerVisible,
    setMovePickerVisible,
    actionsMenuVisible,
    setActionsMenuVisible,
    deleteListVisible,
    setDeleteListVisible,
    moveNotice,
    openLock,
    deleteList,
    duplicateList,
    moveListTo,
  } = useListDetailActions({ list, listId, collections, refresh, navigation, vaultReady });

  const repoItems = useMemo(() => itemsByListId.get(listId) ?? [], [itemsByListId, listId]);
  // Items are loaded per list on demand; `dataVersion` re-fetches after any
  // mutation/refresh so the open list stays current without loading every list.
  const [loadedListId, setLoadedListId] = useState<number | null>(
    itemsByListId.has(listId) ? listId : null,
  );
  const itemsReady = loadedListId === listId || itemsByListId.has(listId);
  useEffect(() => {
    let active = true;
    void ensureListItems(listId).finally(() => {
      if (active) setLoadedListId(listId);
    });
    return () => { active = false; };
  }, [ensureListItems, listId, dataVersion]);
  const store = useItemStore({ listId, repoItems, refresh, vault });
  const { reorder, toggle } = store;
  const items = store.items;
  const hasPhotos = useMemo(() => items.some(i => parseItemPhotos(i.pictures).length > 0), [items]);
  const unlockedLists = useMemo(
    () => otherUnlockedLists(lists, listId, lockedListIds),
    [lists, listId, lockedListIds],
  );
  const hasOtherLists = unlockedLists.length > 0;
  const canMerge = !!list && !locked && (list.total ?? 0) > 0 && hasOtherLists;

  const {
    mergePickerVisible,
    openMergePicker,
    closeMergePicker,
    mergeTarget,
    setMergeTarget,
    mergeBusy,
    doMerge,
  } = useMergeFlow({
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

  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState('');

  const {
    selectMode,
    selectedIds,
    toggleItem,
    toggleSelectMode,
    allSelected,
    toggleSelectAll,
    exitSelectMode,
    deleteConfirmVisible,
    openDeleteConfirm,
    closeDeleteConfirm,
    confirmDelete,
  } = useSelectMode({
    deleteMany: store.removeMany,
    afterDelete: refresh,
  });

  useSelectSearchHeader({
    navigation,
    searchActive,
    onSearchClose: useCallback(() => { setQuery(''); setSearchActive(false); }, []),
    onSearchToggle: useCallback(() => setSearchActive(true), []),
    selectMode,
    visible: items.length > 0,
    showSelect: items.length > 0,
    showSearch: items.length > 0,
    onToggleSelect: toggleSelectMode,
  });

  const existingNames = useMemo(() => uniqueNormalizedNames(items.map(i => i.name)), [items]);
  const filteredItems = useMemo(() => filterItemsByQuery(items, query), [items, query]);

  const { display: dragItems, onDragEnd: handleDragEnd } = useDragOrder(
    filteredItems,
    useCallback((ids: number[]) => {
      void reorder(ids);
    }, [reorder]),
  );

  const {
    sortValue,
    sortDirection,
    selectSort,
    sortModalVisible,
    openSortModal,
    closeSortModal,
    sortActive,
    displayItems,
    sortOptions,
    sortLabel,
  } = useItemSort({ filteredItems, dragItems });

  const selectableItemIds = useMemo(() => displayItems.map(item => item.id), [displayItems]);

  const {
    registerRow,
    requestReveal,
    onScroll: handleItemsScroll,
    onLayout: handleItemsLayout,
    onContentSizeChange: handleItemsContentSize,
  } = useItemScroll({ scrollRef: itemsScrollRef, keyboardOpen });
  const {
    copiedAction,
    copiedToName,
    copyPickerVisible,
    openCopyPicker,
    closeCopyPicker,
    copyList,
    copyToList,
  } = useClipboardCopy({ list, items, refresh });

  const mergeNoticeVisible = useMergeNotice(notice);

  const { editing, setEditing, editingExclusiveNames, saveEdit, deleteItem } = useItemEditing({
    items,
    update: store.update,
    remove: store.remove,
  });

  const {
    clearCompletedVisible,
    openClearCompleted,
    closeClearCompleted,
    completeAll,
    uncompleteAll,
    clearCompleted,
  } = useBatchItemActions({
    setAllChecked: store.setAllChecked,
    deleteCompleted: store.deleteCompleted,
  });

  const numeric = list?.kind === LIST_KINDS.numeric;
  const { done, total, pct, countPercentText, valueProgress } = useListDetailProgress(items, numeric, listFormat);

  const handleAdded = useCallback((item: Item | null) => {
    if (!item) return;
    // A search that hides the item you just wrote is worse than losing the
    // filter: clear it so the new row can actually be shown.
    if (query.trim() !== '' && searchHidesItem(query, item)) {
      setQuery('');
      setSearchActive(false);
    }
    requestReveal(item.id);
  }, [query, requestReveal]);

  const submitLock = useCallback(
    async (passphrase: string, currentPassphrase: string) => {
      if (locked) {
        await changePassphrase(currentPassphrase, passphrase);
        setLockModalVisible(false);
        markPassphraseChanged();
        return;
      }
      await lockList(passphrase);
      setLockModalVisible(false);
      await refresh();
    },
    [locked, changePassphrase, lockList, setLockModalVisible, markPassphraseChanged, refresh],
  );

  const renderItem = useCallback<SortableGridRenderItem<Item>>(
    ({ item }) => (
      <View ref={node => registerRow(item.id, node)} collapsable={false}>
        <ItemRow
          item={item}
          selectMode={selectMode}
          selected={selectedIds.has(item.id)}
          numeric={numeric}
          amountFormat={listFormat}
          onToggle={() => (selectMode ? toggleItem(item.id) : void toggle(item.id))}
          onEdit={() => setEditing(item)}
        />
      </View>
    ),
    [selectMode, selectedIds, toggleItem, toggle, setEditing, numeric, listFormat, registerRow],
  );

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
        <View style={listDetailStyles.itemsLoading}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
      </ScreenShell>
    );
  }

  const canMove = collections.length > 0 || list.collection_id !== null;
  const canCopyToList = !locked && items.length > 0 && hasOtherLists;
  const feedbackNotice = moveNotice
    ?? (mergeNoticeVisible ? labels.list_merged(list.name) : undefined)
    ?? (passphraseChanged ? labels.vault_passphrase_changed : undefined);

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

  const noResults = searchActive && items.length > 0 && filteredItems.length === 0;

  return (
    <ScreenShell>
      <View testID="list-body" style={[listDetailStyles.body, keyboardOpen && { paddingBottom: keyboardHeight }]}>
        {searchActive && !selectMode ? (
          <View style={listDetailStyles.topPad}>
            <SearchBar
              placeholder={labels.item_search_placeholder}
              value={query}
              onChangeText={setQuery}
              onClose={() => { setQuery(''); setSearchActive(false); }}
              autoFocus
            />
          </View>
        ) : null}
        {/* Sticky top area: header (icon/name/buttons + count bar + value bar)
            and the batch toolbar. It stays fixed above the scrolling items, and
            above the bottom bar while the keyboard is open. */}
        <View testID="list-sticky">
          <View
            testID="list-header-surface"
            style={[listDetailStyles.headerSurface, { backgroundColor: c.surface, borderBottomColor: c.border }]}
          >
            {header}
          </View>
          {items.length > 0 && !selectMode && !searchActive && !keyboardOpen ? (
            <BatchToolbar
              sortLabel={sortLabel}
              sortActive={sortActive}
              sortDirection={sortDirection}
              done={done}
              total={total}
              onOpenSort={openSortModal}
              onCompleteAll={() => void completeAll()}
              onUncompleteAll={() => void uncompleteAll()}
              onClearCompleted={openClearCompleted}
            />
          ) : null}
        </View>

        {selectMode && selectableItemIds.length > 0 ? (
          <SelectAllRow
            allSelected={allSelected(selectableItemIds)}
            countLabel={labels.select_count(selectableItemIds.length)}
            selectAllLabel={labels.select_all}
            deselectAllLabel={labels.deselect_all}
            onToggle={() => toggleSelectAll(selectableItemIds)}
          />
        ) : null}

        <ItemList
          displayItems={displayItems}
          renderItem={renderItem}
          sortEnabled={!selectMode && query === '' && items.length > 1 && !sortActive}
          onDragEnd={handleDragEnd}
          noResults={noResults}
          emptyIcon={list.icon as IconName}
          scrollRef={itemsScrollRef}
          onContentSizeChange={handleItemsContentSize}
          onScroll={handleItemsScroll}
          onLayout={handleItemsLayout}
          contentPaddingTop={keyboardOpen && !selectMode ? ITEM_LIST_EDGE_GAP : 0}
          selectMode={selectMode}
        />

        {!selectMode ? (
          <AddItemBar
            listId={listId}
            existingNames={existingNames}
            numeric={numeric}
            photosAllowed={!locked}
            amountFormat={listFormat}
            onAdded={handleAdded}
            onSubmitOverride={store.add}
          />
        ) : (
          <SelectionActionBar
            selectedCount={selectedIds.size}
            countLabel={labels.select_selected(selectedIds.size)}
            deleteLabel={labels.select_delete}
            cancelLabel={labels.common_cancel}
            onDelete={openDeleteConfirm}
            onCancel={exitSelectMode}
            deleteAccessibilityLabel={labels.select_delete}
            cancelAccessibilityLabel={labels.select_exit_mode}
          />
        )}
      </View>

      <ListDetailModals
        list={list}
        collections={collections}
        unlockedLists={unlockedLists}
        numeric={numeric}
        locked={locked}
        hasPhotos={hasPhotos}
        amountFormat={listFormat}
        edit={{
          item: editing,
          names: editingExclusiveNames,
          onCancel: () => setEditing(null),
          onSave: (name, note, photos, amountMinor, quantity) =>
            saveEdit(name, note, photos, amountMinor, quantity),
          onDelete: () => void deleteItem(),
        }}
        selection={{
          visible: deleteConfirmVisible,
          count: selectedIds.size,
          onCancel: closeDeleteConfirm,
          onConfirm: confirmDelete,
        }}
        clearCompleted={{
          visible: clearCompletedVisible,
          done,
          onCancel: closeClearCompleted,
          onConfirm: () => void clearCompleted(),
        }}
        sort={{
          visible: sortModalVisible,
          options: sortOptions,
          value: sortValue,
          onSelect: selectSort,
          onClose: closeSortModal,
        }}
        copyPicker={{
          visible: copyPickerVisible,
          onSelect: copyToList,
          onClose: closeCopyPicker,
        }}
        movePicker={{
          visible: movePickerVisible,
          onSelect: collectionId => void moveListTo(collectionId),
          onClose: () => setMovePickerVisible(false),
        }}
        actionsMenu={{
          visible: actionsMenuVisible,
          canCopyToList,
          canMove,
          canMerge,
          canDuplicate: !locked,
          onCopyToList: openCopyPicker,
          onMove: () => setMovePickerVisible(true),
          onMerge: openMergePicker,
          onDuplicate: duplicateList,
          onDelete: () => setDeleteListVisible(true),
          onClose: () => setActionsMenuVisible(false),
        }}
        mergePicker={{
          visible: mergePickerVisible,
          onSelect: setMergeTarget,
          onClose: closeMergePicker,
        }}
        mergeConfirm={{
          target: mergeTarget,
          busy: mergeBusy,
          onCancel: () => setMergeTarget(null),
          onConfirm: () => {
            if (mergeTarget) void doMerge(mergeTarget);
          },
        }}
        deleteConfirm={{
          visible: deleteListVisible,
          onCancel: () => setDeleteListVisible(false),
          onConfirm: () => void deleteList(),
        }}
        lock={{
          visible: lockModalVisible,
          onClose: () => setLockModalVisible(false),
          onConfirm: submitLock,
        }}
        info={{ visible: vaultInfoVisible, onClose: () => setVaultInfoVisible(false) }}
      />
    </ScreenShell>
  );
}
