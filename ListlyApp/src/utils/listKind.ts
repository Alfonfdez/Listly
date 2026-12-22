import type { CurrencyId } from '../constants/currencies';
import { LIST_KINDS, type AmountFormat, type ListKind } from '../constants/types';

export interface ListKindOverrides {
  kind: ListKind;
  currency?: CurrencyId | null;
  amount_format?: AmountFormat | null;
}

/**
 * List kind plus the numeric-format overrides it sends to the repo. Standard
 * lists omit the override keys entirely; numeric lists always send both (null
 * means "use the global setting").
 */
export function listKindOverrides(
  kind: ListKind,
  currency: CurrencyId | null,
  amountFormat: AmountFormat | null,
): ListKindOverrides {
  return kind === LIST_KINDS.numeric
    ? { kind, currency, amount_format: amountFormat }
    : { kind };
}
