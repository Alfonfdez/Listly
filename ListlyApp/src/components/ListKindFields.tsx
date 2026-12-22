import type { CurrencyId } from '../constants/currencies';
import { LIST_KINDS, type AmountFormat, type ListKind } from '../constants/types';
import KindSelectRow from './KindSelectRow';
import NumericListFormatFields from './NumericListFormatFields';

interface Props {
  kind: ListKind;
  onChangeKind: (kind: ListKind) => void;
  currency: CurrencyId | null;
  amountFormat: AmountFormat | null;
  onChangeCurrency: (value: CurrencyId | null) => void;
  onChangeAmountFormat: (value: AmountFormat | null) => void;
}

/** Kind selector plus the per-list currency/format fields for numeric lists. */
export default function ListKindFields({
  kind,
  onChangeKind,
  currency,
  amountFormat,
  onChangeCurrency,
  onChangeAmountFormat,
}: Props) {
  return (
    <>
      <KindSelectRow kind={kind} onChange={onChangeKind} />
      {kind === LIST_KINDS.numeric ? (
        <NumericListFormatFields
          currency={currency}
          amountFormat={amountFormat}
          onChangeCurrency={onChangeCurrency}
          onChangeAmountFormat={onChangeAmountFormat}
        />
      ) : null}
    </>
  );
}
