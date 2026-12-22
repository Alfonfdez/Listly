import { useCallback, useMemo } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { vaultRepo } from '../database';
import { useVaultSession } from './useVaultSession';
import { useRelockOnBackground } from './useRelockOnBackground';
import { isVaultAvailable, isWrongPassphrase } from '../utils/vaultCrypto';
import { logError, ERROR_SCOPE } from '../utils/errors';

/** The locked-list session for one list, with the header-facing error handling. */
export function useListDetailVault(listId: number, refresh: () => Promise<boolean>) {
  const vault = useVaultSession(listId);
  const vaultReady = useMemo(() => isVaultAvailable(), []);
  const { relock, unlock, removeLock, changePassphrase: savePassphrase } = vault;

  useRelockOnBackground(vault.unlocked, relock);

  // Leaving the screen discards the session; coming back refreshes the data.
  useFocusEffect(
    useCallback(() => {
      void refresh();
      return () => {
        relock();
      };
    }, [refresh, relock]),
  );

  const unlockWithFeedback = useCallback(async (passphrase: string) => {
    try {
      await unlock(passphrase);
    } catch (error) {
      logError(ERROR_SCOPE.unlockList, error);
      throw error;
    }
  }, [unlock]);

  const removeLockWithFeedback = useCallback(async (passphrase: string) => {
    try {
      if (await removeLock(passphrase)) await refresh();
    } catch (error) {
      logError(ERROR_SCOPE.removeLock, error);
      throw error;
    }
  }, [removeLock, refresh]);

  const lockList = useCallback(async (passphrase: string) => {
    try {
      await vaultRepo.lock(listId, passphrase, await vaultRepo.readPlainItems(listId));
    } catch (error) {
      if (!isWrongPassphrase(error)) logError(ERROR_SCOPE.lockList, error);
      throw error;
    }
  }, [listId]);

  const changePassphrase = useCallback(async (currentPassphrase: string, newPassphrase: string) => {
    try {
      await savePassphrase(currentPassphrase, newPassphrase);
    } catch (error) {
      if (!isWrongPassphrase(error)) logError(ERROR_SCOPE.changePassphrase, error);
      throw error;
    }
  }, [savePassphrase]);

  return {
    vault,
    vaultReady,
    unlock: unlockWithFeedback,
    removeLock: removeLockWithFeedback,
    lockList,
    changePassphrase,
  };
}
