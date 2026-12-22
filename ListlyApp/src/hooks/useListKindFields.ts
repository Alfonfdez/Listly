import { useState } from 'react';
import { LIST_KINDS, type AmountFormat, type ListKind } from '../constants/types';
import type { CurrencyId } from '../constants/currencies';

export interface ListKindInitialValues {
  kind?: ListKind;
  currency?: CurrencyId | null;
  amountFormat?: AmountFormat | null;
}

export interface ListKindFieldsProps {
  kind: ListKind;
  onChangeKind: (kind: ListKind) => void;
  currency: CurrencyId | null;
  amountFormat: AmountFormat | null;
  onChangeCurrency: (value: CurrencyId | null) => void;
  onChangeAmountFormat: (value: AmountFormat | null) => void;
}

/** Kind/currency/format state and `ListKindFields` props shared by create/edit list. */
export function useListKindFields(initial: ListKindInitialValues = {}) {
  const [kind, setKind] = useState<ListKind>(initial.kind ?? LIST_KINDS.standard);
  const [currency, setCurrency] = useState<CurrencyId | null>(initial.currency ?? null);
  const [amountFormat, setAmountFormat] = useState<AmountFormat | null>(initial.amountFormat ?? null);

  return {
    kind,
    currency,
    amountFormat,
    kindFieldsProps: {
      kind,
      onChangeKind: setKind,
      currency,
      amountFormat,
      onChangeCurrency: setCurrency,
      onChangeAmountFormat: setAmountFormat,
    } satisfies ListKindFieldsProps,
  };
}
