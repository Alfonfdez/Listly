import { StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { SPACING, FIELD_HEIGHT } from '../constants/layout';
import { fieldSurface } from './componentStyles';
import { ItemAmountField } from './ItemFields';
import CalculatorTrigger from './CalculatorTrigger';
import FormField from './FormField';

interface Props {
  stacked: boolean;
  amountDisplay: string;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onOpenCalculator: () => void;
}

/** Amount field with inline calculator trigger for numeric item forms. */
export default function ItemFormAmountField({
  stacked,
  amountDisplay,
  onChangeText,
  onFocus,
  onBlur,
  onOpenCalculator,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <FormField
      label={labels.item_amount_label}
      style={stacked ? undefined : styles.amountField}
      right={
        <CalculatorTrigger variant="inline" onPress={onOpenCalculator} />
      }
    >
      <ItemAmountField
        value={amountDisplay}
        onChangeText={onChangeText}
        onFocus={onFocus}
        onBlur={onBlur}
        style={[styles.input, styles.amountInput, fieldSurface(c)]}
      />
    </FormField>
  );
}

const styles = StyleSheet.create({
  input: {
    paddingVertical: SPACING.smMid,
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
