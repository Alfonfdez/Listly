import type { ItemNumericDraft } from '../hooks/useItemDraft';
import type { AmountFormatOptions } from '../utils/numeric';
import { ITEM_FORM_TEST_IDS } from '../constants/testIds';
import { NUMERIC_FIELDS_VARIANTS, NUMERIC_LAYOUTS } from '../constants/types';
import { ItemQuantityField } from './ItemFields';
import AddItemAmountField from './AddItemAmountField';
import AddItemLineTotal from './AddItemLineTotal';
import NumericFieldsLayout from './NumericFieldsLayout';

interface Props {
  numeric: boolean;
  stacked: boolean;
  controlHeight: number;
  format: Required<AmountFormatOptions>;
  onOpenCalculator: () => void;
  draft: ItemNumericDraft;
}

/** Numeric amount/quantity/total row for the inline add-item composer. */
export default function AddItemNumericFields({
  numeric,
  stacked,
  controlHeight,
  format,
  onOpenCalculator,
  draft,
}: Props) {
  if (!numeric) return null;

  return (
    <NumericFieldsLayout
      testID={ITEM_FORM_TEST_IDS.addItemNumericFields}
      variant={NUMERIC_FIELDS_VARIANTS.add}
      layout={stacked ? NUMERIC_LAYOUTS.stacked : NUMERIC_LAYOUTS.inline}
      amount={(
        <AddItemAmountField
          controlHeight={controlHeight}
          amountDisplay={draft.amountDisplay}
          onChangeText={draft.onAmountChange}
          onFocus={draft.onAmountFocus}
          onBlur={draft.onAmountBlur}
          onOpenCalculator={onOpenCalculator}
        />
      )}
      quantity={<ItemQuantityField value={draft.quantity} onChange={draft.setQuantity} />}
      total={(
        <AddItemLineTotal
          amountMinor={draft.amountMinor}
          quantity={draft.quantity}
          format={format}
          stacked={stacked}
        />
      )}
    />
  );
}
