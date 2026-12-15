import { useCallback, useRef, useState } from 'react';
import { itemRepo } from '../database';
import type { Item } from '../database/types';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { serializeItemPhotos } from '../utils/itemPhotos';
import type { useItemDraft } from './useItemDraft';

export interface AddItemSubmitData {
  name: string;
  note: string | null;
  pictures: string | null;
  amount_minor: number | null;
  quantity: number;
}

export type AddItemSubmitOverride = (data: AddItemSubmitData) => Promise<Item | null>;

interface Options {
  listId: number;
  draft: ReturnType<typeof useItemDraft>;
  photosAllowed: boolean;
  onAdded: (item: Item | null) => void | Promise<void>;
  onSubmitOverride?: AddItemSubmitOverride;
  /** Runs after a successful write and draft reset (used to collapse the note UI). */
  onSubmitted?: () => void;
}

export function useAddItemSubmit({
  listId,
  draft,
  photosAllowed,
  onAdded,
  onSubmitOverride,
  onSubmitted,
}: Options): { adding: boolean; submit: () => Promise<void> } {
  const [adding, setAdding] = useState(false);
  // The ref blocks a second press landing in the same tick, before the state
  // update that disables the button has rendered.
  const addingRef = useRef(false);

  const submit = useCallback(async () => {
    // The draft is only cleared after the insert resolves, so a second tap (or
    // Enter) while it runs would add the same item twice.
    if (addingRef.current) return;
    if (draft.validate()) return;
    const payload = draft.buildPayload();
    addingRef.current = true;
    setAdding(true);
    try {
      const data: AddItemSubmitData = {
        name: payload.name,
        note: payload.note,
        pictures: photosAllowed ? serializeItemPhotos(payload.photos) : null,
        amount_minor: payload.amountMinor,
        quantity: payload.quantity,
      };
      const created = onSubmitOverride
        ? await onSubmitOverride(data)
        : await itemRepo.create({ list_id: listId, checked: 0, ...data });
      await draft.finalizePhotos();
      draft.reset();
      onSubmitted?.();
      // Only a written row can be scrolled to; a failed insert keeps the
      // draft and must not move the list.
      await onAdded(created);
    } catch (err) {
      logError(ERROR_SCOPE.addItem, err);
    } finally {
      addingRef.current = false;
      setAdding(false);
    }
  }, [draft, photosAllowed, onSubmitOverride, listId, onSubmitted, onAdded]);

  return { adding, submit };
}
