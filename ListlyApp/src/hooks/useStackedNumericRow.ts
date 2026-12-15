import { useWindowDimensions } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { TEXT_SIZES } from '../constants/types';
import { TEXT_SIZE_SCALE } from '../constants/typography';

/**
 * Above this effective text scale the compact numeric row (Amount, calculator,
 * Quantity, Total) no longer fits on one line at 375 px: the fixed Total slot
 * and the quantity input grow, leaving the Amount input unusable. The row then
 * stacks into Amount + calculator / Quantity + Total.
 */
export const STACKED_NUMERIC_FONT_SCALE = TEXT_SIZE_SCALE[TEXT_SIZES.large];

export function useStackedNumericRow(): boolean {
  const { config } = useConfig();
  const { fontScale } = useWindowDimensions();
  return config.textSize === TEXT_SIZES.large || fontScale > STACKED_NUMERIC_FONT_SCALE;
}
