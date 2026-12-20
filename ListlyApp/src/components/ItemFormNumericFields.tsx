import { ITEM_FORM_TEST_IDS } from '../constants/testIds';
import { StyleSheet, View } from 'react-native';
import type { useItemDraft } from '../hooks/useItemDraft';
import type { CurrencyId } from '../constants/currencies';
import type { AmountFormatOptions } from '../utils/numeric';
import ItemFormAmountField from './ItemFormAmountField';
import ItemFormQuantityField from './ItemFormQuantityField';
import ItemFormTotalField from './ItemFormTotalField';

interface Props {
  numeric: boolean;
  stacked: boolean;
  wideTotal: boolean;
  totalLabel: string;
  totalCurrency: CurrencyId;
  format: Required<AmountFormatOptions>;
  onOpenCalculator: () => void;
  draft: Pick<
    ReturnType<typeof useItemDraft>,
    | 'amountDisplay'
    | 'onAmountChange'
    | 'onAmountFocus'
    | 'onAmountBlur'
    | 'amountMinor'
    | 'quantity'
    | 'setQuantity'
  >;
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

  const amountField = (
    <ItemFormAmountField
      stacked={stacked}
      amountDisplay={draft.amountDisplay}
      onChangeText={draft.onAmountChange}
      onFocus={draft.onAmountFocus}
      onBlur={draft.onAmountBlur}
      onOpenCalculator={onOpenCalculator}
    />
  );

  const quantityField = (
    <ItemFormQuantityField
      value={draft.quantity}
      onChange={draft.setQuantity}
    />
  );

  const totalField = (
    <ItemFormTotalField
      label={totalLabel}
      wideTotal={wideTotal}
      amountMinor={draft.amountMinor}
      quantity={draft.quantity}
      currency={totalCurrency}
      amountFormat={format.amountFormat}
    />
  );

  if (wideTotal) {
    return (
      <View testID={ITEM_FORM_TEST_IDS.itemFormNumericFields} style={styles.numericStack}>
        {amountField}
        {quantityField}
        {totalField}
      </View>
    );
  }

  if (stacked) {
    return (
      <View testID={ITEM_FORM_TEST_IDS.itemFormNumericFields} style={styles.numericStack}>
        {amountField}
        <View style={styles.numericRow}>
          {quantityField}
          <View style={styles.numericSpacer} />
          {totalField}
        </View>
      </View>
    );
  }

  return (
    <View testID={ITEM_FORM_TEST_IDS.itemFormNumericFields} style={styles.numericRow}>
      {amountField}
      {quantityField}
      {totalField}
    </View>
  );
}

const styles = StyleSheet.create({
  numericRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  numericStack: {
    gap: 6,
  },
  numericSpacer: {
    flex: 1,
  },
});
