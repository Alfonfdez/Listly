import { ITEM_FORM_TEST_IDS } from '../constants/testIds';
import { StyleSheet, View } from 'react-native';
import type { useItemDraft } from '../hooks/useItemDraft';
import type { AmountFormatOptions } from '../utils/numeric';
import { ItemQuantityField } from './ItemFields';
import AddItemAmountField from './AddItemAmountField';
import AddItemLineTotal from './AddItemLineTotal';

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
  if (!numeric) return null;

  const amountWithCalculator = (
    <AddItemAmountField
      controlHeight={controlHeight}
      amountDisplay={draft.amountDisplay}
      onChangeText={draft.onAmountChange}
      onFocus={draft.onAmountFocus}
      onBlur={draft.onAmountBlur}
      onOpenCalculator={onOpenCalculator}
    />
  );
  const quantityField = <ItemQuantityField value={draft.quantity} onChange={draft.setQuantity} />;
  const lineTotal = (
    <AddItemLineTotal
      amountMinor={draft.amountMinor}
      quantity={draft.quantity}
      format={format}
      stacked={stacked}
    />
  );

  if (stacked) {
    return (
      <View testID={ITEM_FORM_TEST_IDS.addItemNumericFields} style={styles.numericStack}>
        <View style={styles.numericRow}>
          {amountWithCalculator}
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
    <View testID={ITEM_FORM_TEST_IDS.addItemNumericFields} style={[styles.numericRow, styles.numericRowTop]}>
      {amountWithCalculator}
      {quantityField}
      {lineTotal}
    </View>
  );
}

const styles = StyleSheet.create({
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
});
