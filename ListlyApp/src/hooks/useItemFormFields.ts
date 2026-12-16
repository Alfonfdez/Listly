import { useCallback } from 'react';
import type { RefObject } from 'react';
import type { ScrollView } from 'react-native';
import { useFontSize } from './useFontSize';
import { useLabels } from './useLabels';
import { useNumericLayout } from './useNumericLayout';
import { useItemCalculator } from './useItemCalculator';
import type { useItemDraft } from './useItemDraft';
import {
  EDIT_ITEM_NAME_LINES,
  EDIT_ITEM_NOTE_LINES,
  ITEM_FIELD_LINE_HEIGHT,
  ITEM_FIELD_VERTICAL_PADDING,
} from '../constants/layout';
import { KEYBOARD_SETTLE_MS } from '../constants/types';
import { CURRENCY_NONE, getCurrencySymbol, usesCurrencyCode } from '../constants/currencies';
import type { AmountFormatOptions } from '../utils/numeric';

// The note label scrolls this far above the keyboard when focused.
const NOTE_FOCUS_MARGIN = 8;

interface Options {
  draft: Pick<ReturnType<typeof useItemDraft>, 'amountMinor' | 'onAmountChange'>;
  format: Required<AmountFormatOptions>;
  fieldsRef: RefObject<ScrollView | null>;
  noteBlockY: RefObject<number>;
}

/** Layout, total-label, calculator and note-focus wiring for the item modal fields. */
export function useItemFormFields({ draft, format, fieldsRef, noteBlockY }: Options) {
  const fs = useFontSize();
  const labels = useLabels();
  const numericLayout = useNumericLayout();
  const stacked = numericLayout !== 'inline';
  const wideTotal = numericLayout === 'wide';
  const calculator = useItemCalculator({
    amountMinor: draft.amountMinor,
    amountFormat: format.amountFormat,
    onAmountChange: draft.onAmountChange,
  });

  const focusNote = useCallback(() => {
    const y = Math.max(0, noteBlockY.current - NOTE_FOCUS_MARGIN);
    setTimeout(() => fieldsRef.current?.scrollTo({ y, animated: true }), KEYBOARD_SETTLE_MS);
  }, [fieldsRef, noteBlockY]);

  // The modal row has room for 1-2 character symbols inline; a 3-letter code
  // moves to the Total label so the Amount input keeps a usable width.
  const totalHasCode = usesCurrencyCode(format.currency);
  const totalCurrency = totalHasCode ? CURRENCY_NONE : format.currency;
  const totalLabel = totalHasCode
    ? `${labels.item_line_total_label} (${getCurrencySymbol(format.currency)})`
    : labels.item_line_total_label;
  // Fixed 3-line name / 7-line note heights so longer text scrolls inside the
  // field instead of growing the modal.
  const fieldLineHeight = fs(ITEM_FIELD_LINE_HEIGHT);
  const nameInputHeight = fieldLineHeight * EDIT_ITEM_NAME_LINES + ITEM_FIELD_VERTICAL_PADDING;
  const noteInputHeight = fieldLineHeight * EDIT_ITEM_NOTE_LINES + ITEM_FIELD_VERTICAL_PADDING;

  return {
    calculator,
    stacked,
    wideTotal,
    totalCurrency,
    totalLabel,
    fieldLineHeight,
    nameInputHeight,
    noteInputHeight,
    focusNote,
  };
}
