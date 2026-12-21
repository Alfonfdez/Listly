import { useCallback, useRef, useState } from 'react';
import { vaultRepo } from '../database';
import type { UnlockedItems } from '../database/repositories/vaultRepo';
import { isWrongPassphrase } from '../utils/vaultCrypto';

/** Unlocked session state, serialized writes and passphrase operations for one list. */
export function useVaultPersistence(listId: number) {
  const [unlocked, setUnlocked] = useState(false);
  const [items, setItems] = useState<UnlockedItems>([]);
  const [wrongPassphrase, setWrongPassphrase] = useState(false);
  const passphraseRef = useRef<string | null>(null);
  // Mutations must read the latest snapshot synchronously: the seal is slow
  // (PBKDF2), so two taps in a row would otherwise both start from the render
  // closure and lose the first change (or reuse a temp id).
  const itemsRef = useRef<UnlockedItems>([]);
  // Last snapshot that reached the vault; the UI only ever publishes this one.
  const publishedRef = useRef<UnlockedItems>([]);
  // Bumped by unlock/relock so a late save cannot repopulate a closed session.
  const sessionRef = useRef(0);
  // Writes are chained so an older seal can never land after a newer one.
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  const publish = useCallback((next: UnlockedItems) => {
    publishedRef.current = next;
    setItems(next);
  }, []);

  const persist = useCallback(
    async (nextItems: UnlockedItems) => {
      const captured = passphraseRef.current;
      if (!captured) return;
      const session = sessionRef.current;
      itemsRef.current = nextItems;
      // Resolve the passphrase when the queued write runs so a mutation queued
      // behind a passphrase change seals with the new passphrase.
      const run = writeQueue.current.then(() =>
        vaultRepo.saveUnlocked(listId, passphraseRef.current ?? captured, nextItems));
      writeQueue.current = run.then(
        () => undefined,
        () => undefined,
      );
      try {
        await run;
        if (sessionRef.current === session) {
          publishedRef.current = nextItems;
          setItems(nextItems);
        }
      } catch (error) {
        // Drop the unsaved snapshot unless a newer mutation already replaced it.
        if (itemsRef.current === nextItems) itemsRef.current = publishedRef.current;
        throw error;
      }
    },
    [listId],
  );

  const unlock = useCallback(
    async (passphrase: string) => {
      const session = sessionRef.current;
      try {
        const decrypted = await vaultRepo.unlock(listId, passphrase);
        if (sessionRef.current !== session) return;
        sessionRef.current += 1;
        passphraseRef.current = passphrase;
        itemsRef.current = decrypted;
        publish(decrypted);
        setWrongPassphrase(false);
        setUnlocked(true);
      } catch (error) {
        if (isWrongPassphrase(error)) {
          setWrongPassphrase(true);
          return;
        }
        throw error;
      }
    },
    [listId, publish],
  );

  const relock = useCallback(() => {
    sessionRef.current += 1;
    passphraseRef.current = null;
    itemsRef.current = [];
    publish([]);
    setUnlocked(false);
    setWrongPassphrase(false);
  }, [publish]);

  const removeLock = useCallback(
    async (passphrase: string): Promise<boolean> => {
      try {
        // Flush queued mutations first, or the restore reads a stale payload.
        await writeQueue.current;
        await vaultRepo.removeLock(listId, passphrase);
        relock();
        return true;
      } catch (error) {
        if (isWrongPassphrase(error)) {
          setWrongPassphrase(true);
          return false;
        }
        throw error;
      }
    },
    [listId, relock],
  );

  const changePassphrase = useCallback(
    async (currentPassphrase: string, newPassphrase: string) => {
      const session = sessionRef.current;
      // Queue the rotation behind pending saves so a mutation queued after it
      // seals with the new passphrase; update the ref inside the task before
      // that next save starts.
      const run = writeQueue.current.then(async () => {
        await vaultRepo.changePassphrase(listId, currentPassphrase, newPassphrase);
        if (sessionRef.current === session) passphraseRef.current = newPassphrase;
      });
      writeQueue.current = run.then(
        () => undefined,
        () => undefined,
      );
      await run;
    },
    [listId],
  );

  const mutate = useCallback(
    async (updater: (current: UnlockedItems) => UnlockedItems) => {
      await persist(updater(itemsRef.current));
    },
    [persist],
  );

  const readItems = useCallback(() => itemsRef.current, []);

  return {
    unlocked,
    items,
    wrongPassphrase,
    unlock,
    relock,
    removeLock,
    changePassphrase,
    mutate,
    readItems,
    persist,
  };
}
