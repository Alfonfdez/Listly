import { useMemo } from 'react';
import type { Item } from '../database/types';
import type { AmountFormatOptions } from '../utils/numeric';
import { resolveListDetailProgress } from '../utils/listDetailProgress';

/**
 * Item-count and value progress for the list header. Numeric lists always get
 * the value bar, including the zero state (0.00 / 0.00 0.00 %).
 */
export function useListDetailProgress(
  items: Item[],
  numeric: boolean,
  listFormat: Required<AmountFormatOptions>,
) {
  return useMemo(
    () => resolveListDetailProgress(items, numeric, listFormat),
    [items, numeric, listFormat],
  );
}
