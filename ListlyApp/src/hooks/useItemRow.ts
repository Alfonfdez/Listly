import { useState } from 'react';
import type { Item } from '../database/types';
import { useNumericLayout } from './useNumericLayout';
import { useItemDisplayFlags } from './useItemDisplayFlags';
import { useResolvedAmountFormat } from './useResolvedAmountFormat';
import type { AmountFormatOptions } from '../utils/numeric';
import { parseItemPhotos } from '../utils/itemPhotos';
import { isOn } from '../utils/flags';
import { NUMERIC_LAYOUTS } from '../constants/types';

interface Options {
  item: Item;
  numeric?: boolean;
  amountFormat?: Required<AmountFormatOptions>;
}

/** Display flags, format, parsed photos and viewer state for an item row. */
export function useItemRow({ item, numeric = false, amountFormat }: Options) {
  const numericLayout = useNumericLayout();
  const wideNumeric = numericLayout === NUMERIC_LAYOUTS.wide;
  const flags = useItemDisplayFlags(numeric);
  const format = useResolvedAmountFormat(amountFormat);
  const isDone = isOn(item.checked);
  const photos = parseItemPhotos(item.pictures);
  const showNote = flags.showNotes && Boolean(item.note);
  const showPhotos = flags.showPhotos && photos.length > 0;
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [noteViewerVisible, setNoteViewerVisible] = useState(false);

  return {
    isDone,
    photos,
    showNote,
    showPhotos,
    wideNumeric,
    format,
    viewerIndex,
    setViewerIndex,
    noteViewerVisible,
    setNoteViewerVisible,
  };
}
