import { useCallback, useEffect, useRef, useState } from 'react';
import { useItemDraft, type ItemDraftSeed } from './useItemDraft';
import type { AmountFormat } from '../constants/types';
import { DuplicateItemNameError, ITEM_NAME_DUPLICATE } from '../constants/domainErrors';
import { ERROR_SCOPE, logError } from '../utils/errors';

interface Options {
  visible: boolean;
  initialName: string;
  initialNote: string;
  initialPhotos: string[];
  existingNames: ReadonlySet<string>;
  numeric?: boolean;
  photosAllowed?: boolean;
  amountFormat?: AmountFormat;
  initialAmountMinor?: number | null;
  initialQuantity?: number;
  onSave: (
    name: string,
    note: string | null,
    photos: string[],
    amountMinor: number | null,
    quantity: number,
  ) => Promise<void>;
  onDelete: () => Promise<boolean>;
  onCancel: () => void;
}

/** Edit-item modal draft seeding, save/cancel/delete lifecycle and delete-confirm state. */
export function useItemFormModal({
  visible,
  initialName,
  initialNote,
  initialPhotos,
  existingNames,
  numeric = false,
  photosAllowed = true,
  amountFormat,
  initialAmountMinor = null,
  initialQuantity = 0,
  onSave,
  onDelete,
  onCancel,
}: Options) {
  const draft = useItemDraft({
    existingNames,
    numeric,
    validateOnChange: true,
    amountFormat,
  });
  const { applySeed, finalizePhotos, discardPhotos } = draft;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  // Blocks a second press landing in the same tick before the state update
  // that disables the button has rendered.
  const savingRef = useRef(false);
  const deletingRef = useRef(false);

  const seed: ItemDraftSeed = {
    name: initialName,
    note: initialNote,
    photos: initialPhotos,
    amountMinor: initialAmountMinor,
    quantity: initialQuantity,
  };
  const initialRef = useRef<ItemDraftSeed>(seed);
  initialRef.current = seed;

  useEffect(() => {
    if (!visible) return;
    applySeed(initialRef.current);
    setConfirmDelete(false);
    setSaving(false);
    savingRef.current = false;
  }, [visible, applySeed]);

  const submit = async () => {
    // The update is awaited by the caller; the modal only closes once it lands,
    // so a second press would save twice.
    if (savingRef.current || deletingRef.current) return;
    if (draft.validate()) return;
    const payload = draft.buildPayload();
    savingRef.current = true;
    setSaving(true);
    try {
      await onSave(
        payload.name,
        payload.note,
        photosAllowed ? payload.photos : [],
        payload.amountMinor,
        payload.quantity,
      );
      await finalizePhotos();
    } catch (error) {
      if (error instanceof DuplicateItemNameError) {
        draft.setNameError(ITEM_NAME_DUPLICATE);
      } else {
        // Keep the modal and its photos so the user can retry or cancel.
        logError(ERROR_SCOPE.saveEntity, error);
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // Unsaved photos created in this form must be discarded once the row is
  // gone; a failed delete keeps them for retry or cancel.
  const deleteItem = async () => {
    if (deletingRef.current || savingRef.current) return;
    deletingRef.current = true;
    try {
      const deleted = await onDelete();
      if (deleted) await discardPhotos();
    } catch (error) {
      logError(ERROR_SCOPE.deleteItem, error);
    } finally {
      deletingRef.current = false;
    }
  };

  // A saved photo removed in this form must survive a cancel: the row still
  // references it, so only the files created here are discarded.
  const cancel = () => {
    if (savingRef.current || deletingRef.current) return;
    void discardPhotos();
    onCancel();
  };

  const openDeleteConfirm = useCallback(() => setConfirmDelete(true), []);
  const closeDeleteConfirm = useCallback(() => setConfirmDelete(false), []);

  const canSave = draft.error === null && draft.name.trim().length > 0 && !saving;

  return {
    draft,
    confirmDelete,
    openDeleteConfirm,
    closeDeleteConfirm,
    saving,
    submit,
    deleteItem,
    cancel,
    canSave,
  };
}
