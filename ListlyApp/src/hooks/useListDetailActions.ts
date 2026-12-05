import { useCallback, useEffect, useRef, useState } from 'react';
import { COPY_FEEDBACK_MS, ROUTES, type NavigationProp } from '../constants/types';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';
import { listRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { useLabels } from './useLabels';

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
  const [passphraseChanged, setPassphraseChanged] = useState(false);
  const [vaultInfoVisible, setVaultInfoVisible] = useState(false);
  const [movePickerVisible, setMovePickerVisible] = useState(false);
  const [actionsMenuVisible, setActionsMenuVisible] = useState(false);
  const [deleteListVisible, setDeleteListVisible] = useState(false);
  const [moveNotice, setMoveNotice] = useState<{ text: string; id: number } | null>(null);
  const moveNoticeSeq = useRef(0);

  const openLock = useCallback(() => {
    if (vaultReady) setLockModalVisible(true);
    else setVaultInfoVisible(true);
  }, [vaultReady]);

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

  return {
    lockModalVisible,
    setLockModalVisible,
    passphraseChanged,
    markPassphraseChanged: useCallback(() => setPassphraseChanged(true), []),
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
  };
}
