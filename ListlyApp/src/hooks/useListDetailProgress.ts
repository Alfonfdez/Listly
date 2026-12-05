import { useMemo } from 'react';
import type { Item } from '../database/types';
import { isOn } from '../utils/flags';
import { formatAmount, formatPercent2, sumTotals, valueProgressPercent, type AmountFormatOptions } from '../utils/numeric';

/**
 * Item-count and value progress for the list header. Numeric lists always get
 * the value bar, including the zero state (0.00 / 0.00 · 0.00 %).
 */
export function useListDetailProgress(
  items: Item[],
  numeric: boolean,
  listFormat: Required<AmountFormatOptions>,
) {
  const done = items.filter(item => isOn(item.checked)).length;
  const total = items.length;
  const countPercent = total > 0 ? (done / total) * 100 : 0;
  const pct = Math.round(countPercent);
  const countPercentText = formatPercent2(countPercent, listFormat.amountFormat);

  const totals = useMemo(
    () =>
      numeric
        ? { all: sumTotals(items, { onlyDone: false }), done: sumTotals(items, { onlyDone: true }) }
        : undefined,
    [numeric, items],
  );

  const valueProgress = useMemo(() => {
    if (!totals) return undefined;
    const percent = valueProgressPercent(totals.all, totals.done);
    return {
      percent,
      percentText: formatPercent2(percent, listFormat.amountFormat),
      doneText: formatAmount(totals.done, listFormat),
      totalText: formatAmount(totals.all, listFormat),
    };
  }, [totals, listFormat]);

  return { done, total, pct, countPercentText, valueProgress };
}
