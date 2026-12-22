import type { Item } from '../database/types';
import { isOn } from './flags';
import { PERCENT_MAX } from './percent';
import {
  formatAmount,
  formatPercent2,
  sumTotals,
  valueProgressPercent,
  type AmountFormatOptions,
} from './numeric';

export interface ListDetailValueProgress {
  percent: number;
  percentText: string;
  doneText: string;
  totalText: string;
}

export interface ListDetailProgress {
  done: number;
  total: number;
  pct: number;
  countPercentText: string;
  valueProgress: ListDetailValueProgress | undefined;
}

/** Item-count and value-weighted progress for the list detail header. */
export function resolveListDetailProgress(
  items: Item[],
  numeric: boolean,
  listFormat: Required<AmountFormatOptions>,
): ListDetailProgress {
  const done = items.filter(item => isOn(item.checked)).length;
  const total = items.length;
  const countPercent = total > 0 ? (done / total) * PERCENT_MAX : 0;
  const pct = Math.round(countPercent);
  const countPercentText = formatPercent2(countPercent, listFormat.amountFormat);

  if (!numeric) {
    return { done, total, pct, countPercentText, valueProgress: undefined };
  }

  const all = sumTotals(items, { onlyDone: false });
  const doneMinor = sumTotals(items, { onlyDone: true });
  const percent = valueProgressPercent(all, doneMinor);
  return {
    done,
    total,
    pct,
    countPercentText,
    valueProgress: {
      percent,
      percentText: formatPercent2(percent, listFormat.amountFormat),
      doneText: formatAmount(doneMinor, listFormat),
      totalText: formatAmount(all, listFormat),
    },
  };
}
