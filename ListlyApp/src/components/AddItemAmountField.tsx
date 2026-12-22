import { StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { fieldSurface } from './componentStyles';
import { ItemAmountField } from './ItemFields';
import CalculatorTrigger from './CalculatorTrigger';

interface Props {
  controlHeight: number;
  amountDisplay: string;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onOpenCalculator: () => void;
}

/** Amount input plus its calculator trigger for the inline add bar. */
export default function AddItemAmountField({
  controlHeight,
  amountDisplay,
  onChangeText,
  onFocus,
  onBlur,
  onOpenCalculator,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <>
      <ItemAmountField
        value={amountDisplay}
        onChangeText={onChangeText}
        onFocus={onFocus}
        onBlur={onBlur}
        style={[styles.input, styles.amountInput, fieldSurface(c), { height: controlHeight }]}
      />
      <CalculatorTrigger onPress={onOpenCalculator} />
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    textAlignVertical: 'center',
  },
  amountInput: {
    flex: 1,
    // Web inputs keep their intrinsic width unless they are allowed to shrink.
    minWidth: 0,
  },
});
