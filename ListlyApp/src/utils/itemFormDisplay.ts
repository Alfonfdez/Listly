import {
  CURRENCY_NONE,
  getCurrencySymbol,
  usesCurrencyCode,
  type CurrencyId,
} from '../constants/currencies';

export interface ItemTotalDisplay {
  totalHasCode: boolean;
  totalCurrency: CurrencyId;
  totalLabel: string;
}

/**
 * The modal row has room for 1-2 character symbols inline; a 3-letter code
 * moves to the Total label so the Amount input keeps a usable width.
 */
export function resolveItemTotalDisplay(
  currency: CurrencyId,
  totalLabel: string,
): ItemTotalDisplay {
  const totalHasCode = usesCurrencyCode(currency);
  return {
    totalHasCode,
    totalCurrency: totalHasCode ? CURRENCY_NONE : currency,
    totalLabel: totalHasCode
      ? `${totalLabel} (${getCurrencySymbol(currency)})`
      : totalLabel,
  };
}
