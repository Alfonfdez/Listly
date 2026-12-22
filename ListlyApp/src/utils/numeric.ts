import { MAX_QUANTITY } from '../constants/types';
import { clampAmountMinor } from './amountFormat';
import { clampPercent, PERCENT_MAX } from './percent';

export * from './amountFormat';

export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const int = Math.trunc(value);
  if (int < 0) return 0;
  if (int > MAX_QUANTITY) return MAX_QUANTITY;
  return int;
}

export function lineTotalMinor(amountMinor: number | null, quantity: number): number {
  return clampAmountMinor((amountMinor ?? 0) * clampQuantity(quantity));
}

export function sumTotals(
  items: { amount_minor: number | null; quantity: number; checked: 0 | 1 }[],
  options: { onlyDone: boolean },
): number {
  let total = 0;
  for (const item of items) {
    if (options.onlyDone && item.checked !== 1) continue;
    total += lineTotalMinor(item.amount_minor, item.quantity);
  }
  return total;
}

// Value-weighted progress (0..100): the share of the total money checked off.
// Guards a non-positive total (returns 0).
export function valueProgressPercent(totalMinor: number, doneMinor: number): number {
  if (totalMinor <= 0) return 0;
  return clampPercent((doneMinor / totalMinor) * PERCENT_MAX);
}
