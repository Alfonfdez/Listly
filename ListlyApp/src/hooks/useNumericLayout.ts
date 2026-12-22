import { useWindowDimensions } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { NUMERIC_LAYOUTS, TEXT_SIZES, type NumericLayout, type TextSize } from '../constants/types';
import { TEXT_SIZE_SCALE } from '../constants/typography';
import { effectiveTextScale, isStackedTextScale } from '../utils/formatters';

/**
 * Above this effective text scale the compact numeric row (Amount, calculator,
 * Quantity, Total) no longer fits on one line at 375 px: the fixed Total slot
 * and the quantity input grow, leaving the Amount input unusable. The row then
 * stacks into Amount + calculator / Quantity + Total.
 */
export const STACKED_NUMERIC_FONT_SCALE = TEXT_SIZE_SCALE[TEXT_SIZES.large];

/** Layout mode for numeric item/editor rows at the current text scales. */
export function numericLayoutFor(textSize: TextSize, fontScale: number): NumericLayout {
  const scale = effectiveTextScale(textSize, fontScale);
  if (isStackedTextScale(scale)) return NUMERIC_LAYOUTS.wide;
  if (textSize === TEXT_SIZES.large || scale > STACKED_NUMERIC_FONT_SCALE) return NUMERIC_LAYOUTS.stacked;
  return NUMERIC_LAYOUTS.inline;
}

export function useNumericLayout(): NumericLayout {
  const { config } = useConfig();
  const { fontScale } = useWindowDimensions();
  return numericLayoutFor(config.textSize, fontScale);
}
