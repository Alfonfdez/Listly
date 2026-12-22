import type { ItemNumericDraft } from '../hooks/useItemDraft';
import type { CurrencyId } from '../constants/currencies';
import { NUMERIC_FIELDS_VARIANTS, NUMERIC_LAYOUTS } from '../constants/types';
import type { AmountFormatOptions } from '../utils/numeric';
import { ITEM_FORM_TEST_IDS } from '../constants/testIds';
import ItemFormAmountField from './ItemFormAmountField';
import ItemFormQuantityField from './ItemFormQuantityField';
import ItemFormTotalField from './ItemFormTotalField';
import NumericFieldsLayout from './NumericFieldsLayout';

interface Props {
  numeric: boolean;
  stacked: boolean;
  wideTotal: boolean;
  totalLabel: string;
  totalCurrency: CurrencyId;
  format: Required<AmountFormatOptions>;
  onOpenCalculator: () => void;
  draft: ItemNumericDraft;
}

/** Amount, quantity and line-total field group for numeric item forms. */
export default function ItemFormNumericFields({
  numeric,
  stacked,
  wideTotal,
  totalLabel,
  totalCurrency,
  format,
  onOpenCalculator,
  draft,
}: Props) {
  if (!numeric) return null;

  return (
    <NumericFieldsLayout
      testID={ITEM_FORM_TEST_IDS.itemFormNumericFields}
      variant={NUMERIC_FIELDS_VARIANTS.form}
      layout={wideTotal ? NUMERIC_LAYOUTS.wide : stacked ? NUMERIC_LAYOUTS.stacked : NUMERIC_LAYOUTS.inline}
      amount={(
        <ItemFormAmountField
          stacked={stacked}
          amountDisplay={draft.amountDisplay}
          onChangeText={draft.onAmountChange}
          onFocus={draft.onAmountFocus}
          onBlur={draft.onAmountBlur}
          onOpenCalculator={onOpenCalculator}
        />
      )}
      quantity={(
        <ItemFormQuantityField
          value={draft.quantity}
          onChange={draft.setQuantity}
        />
      )}
      total={(
        <ItemFormTotalField
          label={totalLabel}
          wideTotal={wideTotal}
          amountMinor={draft.amountMinor}
          quantity={draft.quantity}
          currency={totalCurrency}
          amountFormat={format.amountFormat}
        />
      )}
    />
  );
}
