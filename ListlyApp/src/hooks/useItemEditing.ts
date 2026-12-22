import { useCallback, useMemo, useState } from 'react';
import { useBusyGuard } from './useBusyGuard';
import { uniqueNormalizedNames } from '../utils/validation';
import { serializeItemPhotos } from '../utils/itemPhotos';
import { logError, ERROR_SCOPE } from '../utils/errors';
import type { Item } from '../database/types';
import type { ItemUpdate } from './useItemStore';

interface Options {
  items: Item[];
  update: (id: number, data: ItemUpdate) => Promise<void>;
  remove: (id: number) => Promise<void>;
}

export function useItemEditing({ items, update, remove }: Options) {
  const [editing, setEditing] = useState<Item | null>(null);
  const { isBusy, run } = useBusyGuard();

  const editingExclusiveNames = useMemo(
    () => (editing ? uniqueNormalizedNames(items.filter(i => i.id !== editing.id).map(i => i.name)) : new Set<string>()),
    [items, editing],
  );

  const saveEdit = useCallback(
    async (
      name: string,
      note: string | null,
      photos: string[],
      amountMinor: number | null,
      quantity: number,
    ) => {
      if (!editing) return;
      await update(editing.id, {
        name,
        note,
        pictures: serializeItemPhotos(photos),
        amount_minor: amountMinor,
        quantity,
      });
      setEditing(null);
    },
    [editing, update],
  );

  const deleteItem = useCallback(async (): Promise<boolean> => {
    if (!editing || isBusy()) return false;
    const deleted = await run(async () => {
      try {
        await remove(editing.id);
        setEditing(null);
        return true;
      } catch (error) {
        // Keep the modal open so the user can retry or cancel.
        logError(ERROR_SCOPE.deleteItem, error);
        return false;
      }
    });
    return deleted ?? false;
  }, [editing, remove, isBusy, run]);

  return { editing, setEditing, editingExclusiveNames, saveEdit, deleteItem };
}
