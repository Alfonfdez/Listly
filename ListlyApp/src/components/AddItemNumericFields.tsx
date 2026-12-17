import { StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import type { useItemDraft } from '../hooks/useItemDraft';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import type { AmountFormatOptions } from '../utils/numeric';
import { fieldSurface } from './componentStyles';
import { ItemAmountField, ItemLineTotal, ItemQuantityField } from './ItemFields';
import CalculatorTrigger from './CalculatorTrigger';

interface Props {
  numeric: boolean;
  stacked: boolean;
  controlHeight: number;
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

/** Numeric amount/quantity/total row for the inline add-item composer. */
export default function AddItemNumericFields({
  numeric,
  stacked,
  controlHeight,
  format,
  onOpenCalculator,
  draft,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  if (!numeric) return null;

  const calculatorButton = <CalculatorTrigger onPress={onOpenCalculator} />;
  const amountField = (
    <ItemAmountField
      value={draft.amountDisplay}
      onChangeText={draft.onAmountChange}
      onFocus={draft.onAmountFocus}
      onBlur={draft.onAmountBlur}
      style={[styles.input, styles.amountInput, fieldSurface(c), { height: controlHeight }]}
    />
  );
  const quantityField = <ItemQuantityField value={draft.quantity} onChange={draft.setQuantity} />;
  const lineTotal = (
    <ItemLineTotal
      amountMinor={draft.amountMinor}
      quantity={draft.quantity}
      fontSize={fs(TYPE_SCALE.control)}
      currency={format.currency}
      amountFormat={format.amountFormat}
      style={[styles.lineTotal, stacked && styles.stackedLineTotal]}
    />
  );

  if (stacked) {
    return (
      <View testID="add-item-numeric-fields" style={styles.numericStack}>
        <View style={styles.numericRow}>
          {amountField}
          {calculatorButton}
        </View>
        <View style={[styles.numericRow, styles.numericWrapRow]}>
          {quantityField}
          <View style={styles.numericSpacer} />
          {lineTotal}
        </View>
      </View>
    );
  }

  return (
    <View testID="add-item-numeric-fields" style={[styles.numericRow, styles.numericRowTop]}>
      {amountField}
      {calculatorButton}
      {quantityField}
      {lineTotal}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    textAlignVertical: 'center',
  },
  numericRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  numericWrapRow: {
    flexWrap: 'wrap',
    rowGap: 8,
  },
  numericRowTop: {
    marginTop: 4,
  },
  numericStack: {
    gap: 8,
    marginTop: 4,
  },
  numericSpacer: {
    flex: 1,
  },
  amountInput: {
    flex: 1,
    // Web inputs keep their intrinsic width unless they are allowed to shrink.
    minWidth: 0,
  },
  lineTotal: {
    fontWeight: FONT_WEIGHT.bold,
    maxWidth: '100%',
  },
  stackedLineTotal: {
    marginLeft: 'auto',
  },
});
