import { useCallback, useRef, useState } from 'react';
import { vaultRepo } from '../database';
import type { UnlockedItems, VaultItemRecord } from '../database/repositories/vaultRepo';
import { isWrongPassphrase } from '../utils/vaultCrypto';
import { dbTimestamp } from '../utils/formatters';

export function useVaultSession(listId: number) {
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
      const passphrase = passphraseRef.current;
      if (!passphrase) return;
      const session = sessionRef.current;
      itemsRef.current = nextItems;
      const run = writeQueue.current.then(() => vaultRepo.saveUnlocked(listId, passphrase, nextItems));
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
      try {
        const decrypted = await vaultRepo.unlock(listId, passphrase);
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
      // A queued save was sealed with the current passphrase; applying it after
      // the change would leave a payload that the new passphrase cannot open.
      await writeQueue.current;
      await vaultRepo.changePassphrase(listId, currentPassphrase, newPassphrase);
      passphraseRef.current = newPassphrase;
    },
    [listId],
  );

  const mutate = useCallback(
    async (updater: (current: UnlockedItems) => UnlockedItems) => {
      await persist(updater(itemsRef.current));
    },
    [persist],
  );

  const addItem = useCallback(
    async (data: {
      name: string;
      note: string | null;
      pictures: string | null;
      amount_minor: number | null;
      quantity: number;
    }) => {
      const current = itemsRef.current;
      const stamp = dbTimestamp();
      // Temp ids stay negative so they never collide with SQLite (positive)
      // ids; derive each new id below the smallest existing one so a fresh
      // session cannot reuse an id already persisted in the vault.
      const id = current.reduce((min, item) => Math.min(min, item.id), 0) - 1;
      const next = [
        ...current,
        {
          id,
          list_id: listId,
          name: data.name,
          checked: 0 as const,
          note: data.note,
          pictures: data.pictures,
          position: current.reduce((max, i) => Math.max(max, i.position), -1) + 1,
          created_at: stamp,
          updated_at: stamp,
          amount_minor: data.amount_minor,
          quantity: data.quantity,
        },
      ];
      await persist(next);
    },
    [listId, persist],
  );

  const updateItem = useCallback(
    async (id: number, data: Partial<Omit<VaultItemRecord, 'id' | 'list_id' | 'created_at'>>) => {
      await mutate(current =>
        current.map(item => (item.id === id ? { ...item, ...data, updated_at: dbTimestamp() } : item)));
    },
    [mutate],
  );

  const deleteItem = useCallback(
    async (id: number) => {
      await mutate(current => current.filter(item => item.id !== id));
    },
    [mutate],
  );

  const deleteMany = useCallback(
    async (ids: number[]) => {
      await mutate(current => current.filter(item => !ids.includes(item.id)));
    },
    [mutate],
  );

  const toggleItem = useCallback(
    async (id: number) => {
      await mutate(current =>
        current.map(item =>
          item.id === id
            ? { ...item, checked: item.checked === 1 ? (0 as const) : (1 as const), updated_at: dbTimestamp() }
            : item));
    },
    [mutate],
  );

  const setAllChecked = useCallback(
    async (checked: boolean) => {
      const flag = checked ? (1 as const) : (0 as const);
      await mutate(current => current.map(item => ({ ...item, checked: flag, updated_at: dbTimestamp() })));
    },
    [mutate],
  );

  const deleteCompleted = useCallback(
    async () => {
      await mutate(current => current.filter(item => item.checked !== 1));
    },
    [mutate],
  );

  const reorder = useCallback(
    async (orderedIds: number[]) => {
      const stamp = dbTimestamp();
      await mutate(current => {
        const byId = new Map(current.map(item => [item.id, item]));
        const ordered = orderedIds
          .map((id, index) => {
            const item = byId.get(id);
            return item ? { ...item, position: index, updated_at: stamp } : null;
          })
          .filter((item): item is VaultItemRecord => item !== null);
        // Never drop rows the caller did not mention: only the given ids get a
        // new position, like `itemRepo.reorder`.
        const seen = new Set(orderedIds);
        const rest = current.filter(item => !seen.has(item.id));
        return [...ordered, ...rest];
      });
    },
    [mutate],
  );

  return {
    unlocked,
    items,
    wrongPassphrase,
    unlock,
    relock,
    removeLock,
    changePassphrase,
    addItem,
    updateItem,
    deleteItem,
    deleteMany,
    toggleItem,
    setAllChecked,
    deleteCompleted,
    reorder,
  };
}
