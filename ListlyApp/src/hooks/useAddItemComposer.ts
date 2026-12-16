import { useCallback, useEffect, useState } from 'react';
import type { Item } from '../database/types';
import { MAX_ITEM_NAME_LENGTH, MAX_ITEM_NOTE_LENGTH } from '../constants/types';
import type { AmountFormatOptions } from '../utils/numeric';
import { useItemDraft } from './useItemDraft';
import { useItemDisplayFlags } from './useItemDisplayFlags';
import { useResolvedAmountFormat } from './useResolvedAmountFormat';
import { useItemCalculator } from './useItemCalculator';
import { useAddItemSubmit, type AddItemSubmitOverride } from './useAddItemSubmit';
import { useLimitAnnouncement } from './useLimitAnnouncement';
import { useLabels } from './useLabels';

interface Options {
  listId: number;
  existingNames: ReadonlySet<string>;
  numeric?: boolean;
  photosAllowed?: boolean;
  amountFormat?: Required<AmountFormatOptions>;
  onAdded: (item: Item | null) => void | Promise<void>;
  onSubmitOverride?: AddItemSubmitOverride;
}

/** State and submit wiring for the inline add-item composer. */
export function useAddItemComposer({
  listId,
  existingNames,
  numeric = false,
  photosAllowed = true,
  amountFormat,
  onAdded,
  onSubmitOverride,
}: Options) {
  const labels = useLabels();
  const flags = useItemDisplayFlags(numeric);
  const format = useResolvedAmountFormat(amountFormat);
  const showPhotos = flags.showPhotos && photosAllowed;

  const draft = useItemDraft({ existingNames, numeric, amountFormat: format.amountFormat });
  const calculator = useItemCalculator({
    amountMinor: draft.amountMinor,
    amountFormat: format.amountFormat,
    onAmountChange: draft.onAmountChange,
  });
  const [noteExpanded, setNoteExpanded] = useState(false);
  const { adding, submit } = useAddItemSubmit({
    listId,
    draft,
    photosAllowed,
    onAdded,
    onSubmitOverride,
    onSubmitted: () => setNoteExpanded(false),
  });
  const canAddDetails = flags.showNotes || showPhotos;
  // `maxLength` truncates input, so reaching the cap is the only "over" state.
  // The counters are hidden here to save height; instead the screen reader gets
  // a hint and a one-time announcement, with no visible error styling (the value
  // is valid and the item can still be added).
  const nameAtMax = draft.name.length >= MAX_ITEM_NAME_LENGTH;
  const noteAtMax = draft.note.length >= MAX_ITEM_NOTE_LENGTH;
  useLimitAnnouncement(nameAtMax, labels.item_max_length_reached);
  useLimitAnnouncement(noteAtMax, labels.item_max_length_reached);

  useEffect(() => {
    if (!canAddDetails) setNoteExpanded(false);
  }, [canAddDetails]);

  const toggleNoteExpanded = useCallback(() => setNoteExpanded(prev => !prev), []);

  return {
    draft,
    calculator,
    adding,
    submit,
    flags,
    format,
    showPhotos,
    noteExpanded,
    toggleNoteExpanded,
    canAddDetails,
    nameAtMax,
    noteAtMax,
  };
}
