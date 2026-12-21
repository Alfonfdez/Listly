import { useCallback, useRef, useState } from 'react';
import { ROUTES, type NavigationProp } from '../constants/types';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { listRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { useLabels } from './useLabels';
import { useTransientValue } from './useTransientValue';

interface Args {
  list: ListWithCounts | undefined;
  listId: number;
  collections: CollectionWithCounts[];
  refresh: () => Promise<boolean>;
  navigation: NavigationProp<'ListDetail'>;
  vaultReady: boolean;
}

/**
 * Owns the list-detail action menu: its modal visibility, the move/delete/
 * duplicate handlers and the transient move/passphrase notices. The screen
 * keeps the data, progress and header composition.
 */
export function useListDetailActions({
  list,
  listId,
  collections,
  refresh,
  navigation,
  vaultReady,
}: Args) {
  const labels = useLabels();
  const [lockModalVisible, setLockModalVisible] = useState(false);
  const { value: passphraseChanged, show: showPassphraseChanged } = useTransientValue<boolean>();
  const [vaultInfoVisible, setVaultInfoVisible] = useState(false);
  const [movePickerVisible, setMovePickerVisible] = useState(false);
  const [actionsMenuVisible, setActionsMenuVisible] = useState(false);
  const [deleteListVisible, setDeleteListVisible] = useState(false);
  const [deleteListBusy, setDeleteListBusy] = useState(false);
  const { value: moveNotice, show: showMoveNotice } = useTransientValue<string>();
  const deletingRef = useRef(false);
  const movingRef = useRef(false);

  const openLock = useCallback(() => {
    if (vaultReady) setLockModalVisible(true);
    else setVaultInfoVisible(true);
  }, [vaultReady]);

  const deleteList = useCallback(async () => {
    if (deletingRef.current) return;
    deletingRef.current = true;
    setDeleteListBusy(true);
    try {
      await listRepo.delete(listId);
      await refresh();
      navigation.popToTop();
    } catch (error) {
      logError(ERROR_SCOPE.deleteList, error);
      setDeleteListVisible(false);
    } finally {
      deletingRef.current = false;
      setDeleteListBusy(false);
    }
  }, [listId, refresh, navigation]);

  const duplicateList = useCallback(() => {
    navigation.navigate(ROUTES.CreateList, { duplicateFromListId: listId });
  }, [navigation, listId]);

  const moveListTo = useCallback(async (collectionId: number | null) => {
    if (!list || collectionId === list.collection_id || movingRef.current) return;
    movingRef.current = true;
    const notice = collectionId === null
      ? labels.list_moved_to_standalone
      : labels.list_moved_to(collections.find(collection => collection.id === collectionId)?.name ?? '');
    try {
      if (collectionId === null) await listRepo.removeFromCollection(listId);
      else await listRepo.moveToCollection(listId, collectionId);
      await refresh();
      showMoveNotice(notice);
    } catch (error) {
      logError(ERROR_SCOPE.moveList, error);
    } finally {
      movingRef.current = false;
    }
  }, [list, collections, labels, listId, refresh, showMoveNotice]);

  return {
    lockModalVisible,
    setLockModalVisible,
    passphraseChanged: passphraseChanged === true,
    markPassphraseChanged: useCallback(() => showPassphraseChanged(true), [showPassphraseChanged]),
    vaultInfoVisible,
    setVaultInfoVisible,
    movePickerVisible,
    setMovePickerVisible,
    actionsMenuVisible,
    setActionsMenuVisible,
    deleteListVisible,
    setDeleteListVisible,
    deleteListBusy,
    moveNotice,
    openLock,
    deleteList,
    duplicateList,
    moveListTo,
  };
}
