import { useWindowDimensions } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { TEXT_SIZES, type TextSize } from '../constants/types';
import { TEXT_SIZE_SCALE } from '../constants/typography';
import { effectiveTextScale } from '../utils/formatters';

/**
 * Above this effective text scale the compact numeric row (Amount, calculator,
 * Quantity, Total) no longer fits on one line at 375 px: the fixed Total slot
 * and the quantity input grow, leaving the Amount input unusable. The row then
 * stacks into Amount + calculator / Quantity + Total.
 */
export const STACKED_NUMERIC_FONT_SCALE = TEXT_SIZE_SCALE[TEXT_SIZES.large];

/**
 * At this effective scale even Quantity + Total no longer fit inside the modal
 * or add bar, so the Total gets its own full-width row.
 */
export const WIDE_NUMERIC_TOTAL_FONT_SCALE = 1.5;

export type NumericLayout = 'inline' | 'stacked' | 'wide';

/** Layout mode for numeric item/editor rows at the current text scales. */
export function numericLayoutFor(textSize: TextSize, fontScale: number): NumericLayout {
  const scale = effectiveTextScale(textSize, fontScale);
  if (scale > WIDE_NUMERIC_TOTAL_FONT_SCALE) return 'wide';
  if (textSize === TEXT_SIZES.large || scale > STACKED_NUMERIC_FONT_SCALE) return 'stacked';
  return 'inline';
}

export function useNumericLayout(): NumericLayout {
  const { config } = useConfig();
  const { fontScale } = useWindowDimensions();
  return numericLayoutFor(config.textSize, fontScale);
}

export function useStackedNumericRow(): boolean {
  return useNumericLayout() !== 'inline';
}
