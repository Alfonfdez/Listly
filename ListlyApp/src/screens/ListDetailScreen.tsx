import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, type ScrollView } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Sortable, { type SortableGridRenderItem } from 'react-native-sortables';
import { useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { LIST_KINDS, COPY_ACTIONS, type IconName, type NavigationProp, type RootStackParamList, COPY_FEEDBACK_MS, AUTO_SCROLL_ACTIVATION_OFFSET, AUTO_SCROLL_MAX_VELOCITY } from '../constants/types';
import { ICONS } from '../constants/icons';
import type { Item } from '../database/types';
import { vaultRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { useApp } from '../context/AppContext';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useSelectMode } from '../hooks/useSelectMode';
import { useDragOrder } from '../hooks/useDragOrder';
import { useLabels } from '../hooks/useLabels';
import { useAmountFormat } from '../hooks/useAmountFormat';
import { uniqueNormalizedNames } from '../utils/validation';
import { filterItemsByQuery } from '../utils/search';
import { parseItemPhotos } from '../utils/itemPhotos';
import { isOn } from '../utils/flags';
import { sumTotals, formatAmount, formatPercent2, resolveListAmountFormat, valueProgressPercent } from '../utils/numeric';
import { HIT_SLOP, ALPHA_SELECTED } from '../components/componentStyles';
import { withAlpha } from '../utils/color';
import ScreenShell from '../components/ScreenShell';
import EmptyState from '../components/EmptyState';
import NotFoundScreen from '../components/NotFoundScreen';
import DetailHeader from '../components/DetailHeader';
import SearchBar from '../components/SearchBar';
import ItemRow from '../components/ItemRow';
import ItemFormModal from '../components/ItemFormModal';
import AddItemBar from '../components/AddItemBar';
import SelectionActionBar from '../components/SelectionActionBar';
import ConfirmModal from '../components/ConfirmModal';
import { useSelectSearchHeader } from '../hooks/useSelectSearchHeader';
import { useItemSort } from '../hooks/useItemSort';
import { useClipboardCopy } from '../hooks/useClipboardCopy';
import { useMergeNotice } from '../hooks/useMergeNotice';
import { useItemEditing } from '../hooks/useItemEditing';
import { useBatchItemActions } from '../hooks/useBatchItemActions';
import OptionPickerModal from '../components/settings/OptionPickerModal';
import ListPickerModal from '../components/ListPickerModal';
import LockListModal from '../components/LockListModal';
import VaultUnlockView from '../components/VaultUnlockView';
import InfoModal from '../components/InfoModal';
import { useVaultSession } from '../hooks/useVaultSession';
import { useItemStore } from '../hooks/useItemStore';
import { useKeyboardHeight } from '../hooks/useKeyboardHeight';
import { isVaultAvailable, isWrongPassphrase } from '../utils/vaultCrypto';

export default function ListDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ListDetail'>>();
  const navigation = useNavigation<NavigationProp<'ListDetail'>>();
  const { listId, notice } = route.params;

  const { lists, itemsByListId, refresh, lockedListIds } = useApp();
  const { activeColors: c } = useConfig();
  const globalFormat = useAmountFormat();
  const fs = useFontSize();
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
  const vaultReady = useMemo(() => isVaultAvailable(), []);

  const repoItems = useMemo(() => itemsByListId.get(listId) ?? [], [itemsByListId, listId]);
  const store = useItemStore({ listId, repoItems, refresh, vault });
  const { reorder, toggle } = store;
  const items = store.items;
  const hasPhotos = useMemo(() => items.some(i => parseItemPhotos(i.pictures).length > 0), [items]);
  const hasOtherLists = useMemo(() => lists.some(l => l.id !== listId && !lockedListIds.has(l.id)), [lists, listId, lockedListIds]);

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
  const maxPosition = useMemo(() => items.reduce((max, i) => Math.max(max, i.position), -1) + 1, [items]);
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
            icon="lock-closed-outline"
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

  const header = (
    <DetailHeader
      icon={list.icon as IconName}
      color={list.color}
      name={list.name}
      progressLabel={labels.home_progress(done, total)}
      onEdit={() => navigation.navigate('EditList', { listId })}
      editAccessibilityLabel={labels.list_edit_label}
      progressPercent={pct}
      progressPercentText={countPercentText}
      valueProgress={valueProgress}
      trailing={
        keyboardOpen ? undefined : (
          <View style={styles.copyGroup}>
            {!locked && items.length > 0 ? (
              <>
                <TouchableOpacity
                  onPress={() => copyList(false)}
                  style={styles.copyButton}
                  accessibilityRole="button"
                  accessibilityLabel={labels.list_copy_names}
                  hitSlop={HIT_SLOP}
                >
                  <Ionicons
                    name={copiedAction === COPY_ACTIONS.names ? ICONS.copied : ICONS.copyNames}
                    size={20}
                    color={copiedAction === COPY_ACTIONS.names ? c.green : c.text}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => copyList(true)}
                  style={styles.copyButton}
                  accessibilityRole="button"
                  accessibilityLabel={labels.list_copy_all}
                  hitSlop={HIT_SLOP}
                >
                  <Ionicons
                    name={copiedAction === COPY_ACTIONS.all ? ICONS.copied : ICONS.copyNotes}
                    size={20}
                    color={copiedAction === COPY_ACTIONS.all ? c.green : c.text}
                  />
                </TouchableOpacity>
                {hasOtherLists && !locked ? (
                  <TouchableOpacity
                    onPress={openCopyPicker}
                    style={styles.copyButton}
                    accessibilityRole="button"
                    accessibilityLabel={labels.list_copy_to}
                    accessibilityHint={labels.list_picker_hint}
                    hitSlop={HIT_SLOP}
                  >
                    <Ionicons
                      name={copiedAction === COPY_ACTIONS.toList ? ICONS.copied : ICONS.copyToList}
                      size={20}
                      color={copiedAction === COPY_ACTIONS.toList ? c.green : c.text}
                    />
                  </TouchableOpacity>
                ) : null}
              </>
            ) : null}
            <TouchableOpacity
              onPress={() => (vaultReady ? setLockModalVisible(true) : setVaultInfoVisible(true))}
              style={styles.copyButton}
              accessibilityRole="button"
              accessibilityLabel={locked ? labels.list_change_passphrase : labels.list_lock_action}
              hitSlop={HIT_SLOP}
            >
              <Ionicons name={locked ? ICONS.key : ICONS.lock} size={20} color={c.text} />
            </TouchableOpacity>
          </View>
        )
      }
      feedback={
        copiedAction ? (
          <Text
            numberOfLines={1}
            accessibilityLiveRegion="polite"
            style={[styles.copiedLabel, { color: c.green, fontSize: fs(12), lineHeight: fs(16) }]}
          >
            {copiedAction === COPY_ACTIONS.toList && copiedToName
              ? labels.list_copied_to(copiedToName)
              : copiedAction === COPY_ACTIONS.all
                ? labels.list_copied_notes
                : labels.list_copied_names}
          </Text>
        ) : null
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
        {/* Sticky top area: header (icon/name/buttons + count bar + value bar),
            the transient notices, and the batch toolbar. It stays fixed above the
            scrolling items, and above the bottom bar while the keyboard is open. */}
        <View testID="list-sticky">
          <View
            testID="list-header-surface"
            style={[styles.headerSurface, { backgroundColor: c.surface, borderBottomColor: c.border }]}
          >
            {header}
            {mergeNoticeVisible && list ? (
              <Text
                style={[styles.mergeNotice, { color: c.green, fontSize: fs(12) }]}
                accessibilityLiveRegion="polite"
              >
                {labels.list_merged(list.name)}
              </Text>
            ) : null}
            {passphraseChanged ? (
              <Text
                style={[styles.mergeNotice, { color: c.green, fontSize: fs(12) }]}
                accessibilityLiveRegion="polite"
              >
                {labels.vault_passphrase_changed}
              </Text>
            ) : null}
          </View>
          {items.length > 0 && !selectMode && !searchActive && !keyboardOpen ? (
            <View testID="list-batch-area" style={styles.batchArea}>
              <View style={styles.batchRow}>
                <TouchableOpacity
                  testID="sort-chip"
                  onPress={openSortModal}
                  style={[
                    styles.batchButton,
                    styles.batchButtonCompact,
                    {
                      borderColor: sortActive ? c.primary : c.border,
                      // Filled chip: sorting is a setting, not a bulk action.
                      backgroundColor: sortActive ? withAlpha(c.primary, ALPHA_SELECTED) : c.surface,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={sortLabel}
                >
                  <Ionicons name={ICONS.sort} size={16} color={sortActive ? c.primary : c.textSecondary} />
                  {sortActive ? (
                    <Ionicons
                      name={sortDirection === 'asc' ? ICONS.sortAsc : ICONS.sortDesc}
                      size={14}
                      color={c.primary}
                    />
                  ) : null}
                  <Ionicons name={ICONS.chevronDown} size={14} color={c.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => void completeAll()}
                  disabled={done === total}
                  style={[styles.batchButton, styles.batchButtonFill, { borderColor: c.border }]}
                  accessibilityRole="button"
                  accessibilityLabel={labels.item_complete_all_a11y}
                >
                  <Ionicons name={ICONS.completeAll} size={16} color={done === total ? c.textSecondary : c.primary} />
                  <Text
                    numberOfLines={1}
                    style={[styles.batchText, { color: done === total ? c.textSecondary : c.primary, fontSize: fs(13) }]}
                  >
                    {labels.item_complete_all}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => void uncompleteAll()}
                  disabled={done === 0}
                  style={[styles.batchButton, styles.batchButtonFill, { borderColor: c.border }]}
                  accessibilityRole="button"
                  accessibilityLabel={labels.item_uncomplete_all_a11y}
                >
                  <Ionicons name={ICONS.uncompleteAll} size={16} color={done === 0 ? c.textSecondary : c.primary} />
                  <Text
                    numberOfLines={1}
                    style={[styles.batchText, { color: done === 0 ? c.textSecondary : c.primary, fontSize: fs(13) }]}
                  >
                    {labels.item_uncomplete_all}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={openClearCompleted}
                  disabled={done === 0}
                  style={[styles.batchButton, styles.batchButtonFill, { borderColor: c.border }]}
                  accessibilityRole="button"
                  accessibilityLabel={labels.item_clear_completed_a11y}
                >
                  <Ionicons name={ICONS.clearCompleted} size={16} color={done === 0 ? c.textSecondary : c.red} />
                  <Text
                    numberOfLines={1}
                    style={[styles.batchText, { color: done === 0 ? c.textSecondary : c.red, fontSize: fs(13) }]}
                  >
                    {labels.item_clear_completed}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
        </View>

        <Animated.ScrollView
          ref={itemsScrollRef}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {displayItems.length === 0 ? (
            noResults ? (
              <EmptyState icon="search-outline" message={labels.home_no_results} />
            ) : (
              <EmptyState icon={list.icon as IconName} message={labels.item_empty} hint={labels.item_empty_hint} color={list.color} />
            )
          ) : (
            <Sortable.Grid
              data={displayItems}
              keyExtractor={item => String(item.id)}
              renderItem={renderItem}
              columns={1}
              sortEnabled={!selectMode && query === '' && items.length > 1 && !sortActive}
              rowGap={8}
              scrollableRef={itemsScrollRef}
              autoScrollDirection="vertical"
              autoScrollActivationOffset={AUTO_SCROLL_ACTIVATION_OFFSET}
              autoScrollMaxVelocity={AUTO_SCROLL_MAX_VELOCITY}
              onDragEnd={handleDragEnd}
            />
          )}
        </Animated.ScrollView>

        {!selectMode ? (
          <AddItemBar
            listId={listId}
            existingNames={existingNames}
            position={maxPosition}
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

      <ItemFormModal
        visible={editing !== null}
        title={labels.item_edit_title}
        initialName={editing?.name ?? ''}
        initialNote={editing?.note ?? ''}
        initialPhotos={parseItemPhotos(editing?.pictures ?? null)}
        existingNames={editingExclusiveNames}
        allowDelete
        numeric={numeric}
        photosAllowed={!locked}
        amountFormat={listFormat}
        initialAmountMinor={editing?.amount_minor ?? null}
        initialQuantity={editing?.quantity ?? 0}
        onCancel={() => setEditing(null)}
        onSave={(name, note, photos, amountMinor, quantity) =>
          void saveEdit(name, note, photos, amountMinor, quantity)
        }
        onDelete={() => void deleteItem()}
      />

      <ConfirmModal
        visible={deleteConfirmVisible}
        title={labels.select_delete_items_confirm(selectedIds.size)}
        message={labels.select_delete_items_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.select_delete}
        onCancel={closeDeleteConfirm}
        onConfirm={confirmDelete}
        destructive
      />

      <ConfirmModal
        visible={clearCompletedVisible}
        title={labels.item_clear_completed_confirm(done)}
        message={labels.item_clear_completed_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.item_delete}
        onCancel={closeClearCompleted}
        onConfirm={() => void clearCompleted()}
        destructive
      />

      <OptionPickerModal
        visible={sortModalVisible}
        title={labels.item_sort}
        options={sortOptions}
        selected={sortValue}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.common_select}
        onSelect={selectSort}
        onClose={closeSortModal}
      />

      <ListPickerModal
        visible={copyPickerVisible}
        title={labels.list_copy_to}
        subtitle={labels.list_copy_picker_subtitle}
        options={lists}
        excludeListId={listId}
        cancelLabel={labels.common_cancel}
        onSelect={copyToList}
        onClose={closeCopyPicker}
      />

      <LockListModal
        visible={lockModalVisible}
        hasPhotos={hasPhotos}
        mode={locked ? 'change' : 'lock'}
        onCancel={() => setLockModalVisible(false)}
        onConfirm={async (passphrase, currentPassphrase) => {
          try {
            if (locked) {
              await vault.changePassphrase(currentPassphrase, passphrase);
              setLockModalVisible(false);
              setPassphraseChanged(true);
              return;
            }
            await vaultRepo.lock(listId, passphrase, await vaultRepo.readPlainItems(listId));
            setLockModalVisible(false);
            await refresh();
          } catch (error) {
            if (!isWrongPassphrase(error)) {
              logError(locked ? ERROR_SCOPE.changePassphrase : ERROR_SCOPE.lockList, error);
            }
            throw error;
          }
        }}
      />

      <InfoModal
        visible={vaultInfoVisible}
        title={labels.vault_unsupported_title}
        message={labels.vault_unsupported_message}
        closeLabel={labels.common_close}
        onClose={() => setVaultInfoVisible(false)}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  headerSurface: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
  },
  batchArea: {
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 8,
  },
  topPad: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  copyGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 1,
    gap: 8,
  },
  copyButton: {
    padding: 4,
  },
  copiedLabel: {
    flexShrink: 1,
    fontWeight: '600',
  },
  mergeNotice: {
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 4,
    marginBottom: 8,
  },
  // Sort + All/None/Clear on a single line: no wrapping, tighter gap, and the
  // three label pills share the remaining width evenly (`flex: 1`), so the row
  // never spills to a second line at 375px in any language.
  batchRow: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: 6,
    marginBottom: 0,
    paddingHorizontal: 0,
  },
  batchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  batchButtonCompact: {
    paddingHorizontal: 10,
  },
  batchButtonFill: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 6,
    minWidth: 0,
  },
  batchText: {
    fontWeight: '600',
    flexShrink: 1,
  },
});
