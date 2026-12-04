import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View, type ScrollView } from 'react-native';
import { useAnimatedRef } from 'react-native-reanimated';
import type { SortableGridRenderItem } from 'react-native-sortables';
import { CommonActions, useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { LIST_KINDS, MERGE_NOTICE, ROUTES, type IconName, type NavigationProp, type RootStackParamList, COPY_FEEDBACK_MS } from '../constants/types';
import { ICONS } from '../constants/icons';
import type { Item, ListWithCounts } from '../database/types';
import { listRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useSelectMode } from '../hooks/useSelectMode';
import { useRelockOnBackground } from '../hooks/useRelockOnBackground';
import { useDragOrder } from '../hooks/useDragOrder';
import { useLabels } from '../hooks/useLabels';
import { useAmountFormat } from '../hooks/useAmountFormat';
import { uniqueNormalizedNames } from '../utils/validation';
import { filterItemsByQuery } from '../utils/search';
import { parseItemPhotos } from '../utils/itemPhotos';
import { isOn } from '../utils/flags';
import { sumTotals, formatAmount, formatPercent2, resolveListAmountFormat, valueProgressPercent } from '../utils/numeric';
import ScreenShell from '../components/ScreenShell';
import EmptyState from '../components/EmptyState';
import NotFoundScreen from '../components/NotFoundScreen';
import DetailHeader from '../components/DetailHeader';
import BatchToolbar from '../components/BatchToolbar';
import { CopyActions, CopyFeedback } from '../components/ListHeaderActions';
import SearchBar from '../components/SearchBar';
import ItemRow from '../components/ItemRow';
import ItemList from '../components/ItemList';
import ListDetailModals from '../components/ListDetailModals';
import AddItemBar from '../components/AddItemBar';
import SelectionActionBar from '../components/SelectionActionBar';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { useItemSort } from '../hooks/useItemSort';
import { useClipboardCopy } from '../hooks/useClipboardCopy';
import { useMergeNotice } from '../hooks/useMergeNotice';
import { useMergeFlow } from '../hooks/useMergeFlow';
import { useItemEditing } from '../hooks/useItemEditing';
import { useBatchItemActions } from '../hooks/useBatchItemActions';
import VaultUnlockView from '../components/VaultUnlockView';
import { useVaultSession } from '../hooks/useVaultSession';
import { useItemStore } from '../hooks/useItemStore';
import { useKeyboardHeight } from '../hooks/useKeyboardHeight';
import { isVaultAvailable } from '../utils/vaultCrypto';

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
  const vault = useVaultSession(listId);
  const [lockModalVisible, setLockModalVisible] = useState(false);
  const [passphraseChanged, setPassphraseChanged] = useState(false);
  const [vaultInfoVisible, setVaultInfoVisible] = useState(false);
  const [movePickerVisible, setMovePickerVisible] = useState(false);
  const [actionsMenuVisible, setActionsMenuVisible] = useState(false);
  const [deleteListVisible, setDeleteListVisible] = useState(false);
  const [moveNotice, setMoveNotice] = useState<{ text: string; id: number } | null>(null);
  const moveNoticeSeq = useRef(0);
  const vaultReady = useMemo(() => isVaultAvailable(), []);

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
  const hasOtherLists = useMemo(() => lists.some(l => l.id !== listId && !lockedListIds.has(l.id)), [lists, listId, lockedListIds]);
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

  const deleteList = useCallback(async () => {
    try {
      await listRepo.delete(listId);
      await refresh();
      navigation.popToTop();
    } catch (error) {
      logError(ERROR_SCOPE.deleteList, error);
      setDeleteListVisible(false);
    }
  }, [listId, refresh, navigation]);

  const duplicateList = useCallback(() => {
    navigation.navigate(ROUTES.CreateList, { duplicateFromListId: listId });
  }, [navigation, listId]);

  const moveListTo = useCallback(async (collectionId: number | null) => {
    if (!list || collectionId === list.collection_id) return;
    const notice = collectionId === null
      ? labels.list_moved_to_standalone
      : labels.list_moved_to(collections.find(collection => collection.id === collectionId)?.name ?? '');
    try {
      if (collectionId === null) await listRepo.removeFromCollection(listId);
      else await listRepo.moveToCollection(listId, collectionId);
      await refresh();
      moveNoticeSeq.current += 1;
      setMoveNotice({ text: notice, id: moveNoticeSeq.current });
    } catch (error) {
      logError(ERROR_SCOPE.moveList, error);
    }
  }, [list, collections, labels, listId, refresh]);

  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState('');

  const {
    selectMode,
    selectedIds,
    toggleItem,
    toggleSelectMode,
    exitSelectMode,
    deleteConfirmVisible,
    openDeleteConfirm,
    closeDeleteConfirm,
    confirmDelete,
  } = useSelectMode({
    deleteMany: store.removeMany,
    afterDelete: refresh,
  });

  const relock = vault.relock;
  useRelockOnBackground(vault.unlocked, relock);
  useFocusEffect(
    useCallback(() => {
      void refresh();
      return () => {
        relock();
      };
    }, [refresh, relock]),
  );

  useEffect(() => {
    if (!passphraseChanged) return;
    const timer = setTimeout(() => setPassphraseChanged(false), COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [passphraseChanged]);

  useEffect(() => {
    if (!moveNotice) return;
    const timer = setTimeout(() => setMoveNotice(null), COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [moveNotice]);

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

  const done = items.filter(i => isOn(i.checked)).length;
  const total = items.length;
  const countPercent = total > 0 ? (done / total) * 100 : 0;
  const pct = Math.round(countPercent);
  const countPercentText = formatPercent2(countPercent, listFormat.amountFormat);
  const numeric = list?.kind === LIST_KINDS.numeric;
  const totals = useMemo(
    () =>
      numeric
        ? { all: sumTotals(items, { onlyDone: false }), done: sumTotals(items, { onlyDone: true }) }
        : undefined,
    [numeric, items],
  );

  // Value-weighted progress bar for numeric lists (spec 034): always shown on a
  // numeric list, including the zero state (0.00 / 0.00 · 0.00 %).
  const valueProgress = useMemo(() => {
    if (!totals) return undefined;
    const percent = valueProgressPercent(totals.all, totals.done);
    return {
      percent,
      percentText: formatPercent2(percent, listFormat.amountFormat),
      doneText: formatAmount(totals.done, listFormat),
      totalText: formatAmount(totals.all, listFormat),
    };
  }, [totals, listFormat]);

  const renderItem = useCallback<SortableGridRenderItem<Item>>(
    ({ item }) => (
      <ItemRow
        item={item}
        selectMode={selectMode}
        selected={selectedIds.has(item.id)}
        numeric={numeric}
        amountFormat={listFormat}
        onToggle={() => (selectMode ? toggleItem(item.id) : void toggle(item.id))}
        onEdit={() => setEditing(item)}
      />
    ),
    [selectMode, selectedIds, toggleItem, toggle, setEditing, numeric, listFormat],
  );

  if (!list) {
    return <NotFoundScreen />;
  }

  if (locked && !vault.unlocked) {
    if (!vaultReady) {
      return (
        <ScreenShell>
          <EmptyState
            icon={ICONS.lock}
            message={labels.vault_unsupported_title}
            hint={labels.vault_unsupported_message}
          />
        </ScreenShell>
      );
    }
    return (
      <ScreenShell>
        <VaultUnlockView
          wrongPassphrase={vault.wrongPassphrase}
          onUnlock={async (passphrase) => {
            try {
              await vault.unlock(passphrase);
            } catch (error) {
              logError(ERROR_SCOPE.unlockList, error);
              throw error;
            }
          }}
          onRemoveLock={async (passphrase) => {
            try {
              if (await vault.removeLock(passphrase)) {
                await refresh();
              }
            } catch (error) {
              logError(ERROR_SCOPE.removeLock, error);
              throw error;
            }
          }}
        />
      </ScreenShell>
    );
  }

  if (!itemsReady) {
    return (
      <ScreenShell>
        <View style={styles.itemsLoading}>
          <ActivityIndicator size="large" color={c.primary} />
        </View>
      </ScreenShell>
    );
  }

  const canMove = collections.length > 0 || list.collection_id !== null;
  const canCopyToList = !locked && items.length > 0 && hasOtherLists;
  const feedbackNotice = moveNotice?.text
    ?? (mergeNoticeVisible ? labels.list_merged(list.name) : undefined)
    ?? (passphraseChanged ? labels.vault_passphrase_changed : undefined);

  const header = (
    <DetailHeader
      icon={list.icon as IconName}
      color={list.color}
      name={list.name}
      progressLabel={labels.home_progress(done, total)}
      onEdit={() => navigation.navigate(ROUTES.EditList, { listId })}
      editAccessibilityLabel={labels.list_edit_label}
      progressPercent={pct}
      progressPercentText={countPercentText}
      valueProgress={valueProgress}
      trailing={
        keyboardOpen ? undefined : (
          <CopyActions
            locked={locked}
            hasItems={items.length > 0}
            copiedAction={copiedAction}
            onCopyNames={() => copyList(false)}
            onCopyNotes={() => copyList(true)}
            onLock={() => (vaultReady ? setLockModalVisible(true) : setVaultInfoVisible(true))}
            onMore={() => setActionsMenuVisible(true)}
          />
        )
      }
      feedback={
        keyboardOpen ? null : (
          <CopyFeedback copiedAction={copiedAction} copiedToName={copiedToName} notice={feedbackNotice} />
        )
      }
    />
  );

  const noResults = searchActive && items.length > 0 && filteredItems.length === 0;

  return (
    <ScreenShell>
      <View testID="list-body" style={[styles.body, keyboardOpen && { paddingBottom: keyboardHeight }]}>
        {searchActive && !selectMode ? (
          <View style={styles.topPad}>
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
            style={[styles.headerSurface, { backgroundColor: c.surface, borderBottomColor: c.border }]}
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

        <ItemList
          displayItems={displayItems}
          renderItem={renderItem}
          sortEnabled={!selectMode && query === '' && items.length > 1 && !sortActive}
          onDragEnd={handleDragEnd}
          noResults={noResults}
          emptyIcon={list.icon as IconName}
          scrollRef={itemsScrollRef}
          selectMode={selectMode}
        />

        {!selectMode ? (
          <AddItemBar
            listId={listId}
            existingNames={existingNames}
            numeric={numeric}
            photosAllowed={!locked}
            amountFormat={listFormat}
            onAdded={() => undefined}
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
        listId={listId}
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
          onChanged: () => setPassphraseChanged(true),
          session: vault,
        }}
        info={{ visible: vaultInfoVisible, onClose: () => setVaultInfoVisible(false) }}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  itemsLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSurface: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
  },
  topPad: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
});
