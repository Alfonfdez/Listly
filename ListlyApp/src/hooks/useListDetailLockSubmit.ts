import { useCallback } from 'react';

interface Options {
  locked: boolean;
  changePassphrase: (currentPassphrase: string, newPassphrase: string) => Promise<void>;
  lockList: (passphrase: string) => Promise<void>;
  setLockModalVisible: (visible: boolean) => void;
  markPassphraseChanged: () => void;
  refresh: () => Promise<unknown>;
}

/** Lock or change-passphrase submit flow for the list detail lock modal. */
export function useListDetailLockSubmit({
  locked,
  changePassphrase,
  lockList,
  setLockModalVisible,
  markPassphraseChanged,
  refresh,
}: Options) {
  return useCallback(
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
}
