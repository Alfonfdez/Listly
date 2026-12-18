import { StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import type { useItemDraft } from '../hooks/useItemDraft';
import { FIELD_HEIGHT } from '../constants/layout';
import type { CurrencyId } from '../constants/currencies';
import type { AmountFormatOptions } from '../utils/numeric';
import { fieldSurface } from './componentStyles';
import {
  ItemAmountField,
  ItemQuantityField,
} from './ItemFields';
import CalculatorTrigger from './CalculatorTrigger';
import FormField from './FormField';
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
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  if (!numeric) return null;

  const amountField = (
    <FormField
      label={labels.item_amount_label}
      style={stacked ? undefined : styles.amountField}
      right={(
        <CalculatorTrigger variant="inline" onPress={onOpenCalculator} />
      )}
    >
      <ItemAmountField
        value={draft.amountDisplay}
        onChangeText={draft.onAmountChange}
        onFocus={draft.onAmountFocus}
        onBlur={draft.onAmountBlur}
        style={[styles.input, styles.amountInput, fieldSurface(c)]}
      />
    </FormField>
  );

  const quantityField = (
    <FormField label={labels.item_quantity_label}>
      <ItemQuantityField value={draft.quantity} onChange={draft.setQuantity} compact />
    </FormField>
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
      <View testID="item-form-numeric-fields" style={styles.numericStack}>
        {amountField}
        {quantityField}
        {totalField}
      </View>
    );
  }

  if (stacked) {
    return (
      <View testID="item-form-numeric-fields" style={styles.numericStack}>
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
    <View testID="item-form-numeric-fields" style={styles.numericRow}>
      {amountField}
      {quantityField}
      {totalField}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    paddingVertical: 10,
  },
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
  amountField: {
    flex: 1,
    minWidth: 0,
  },
  amountInput: {
    minWidth: 0,
    height: FIELD_HEIGHT,
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
});
