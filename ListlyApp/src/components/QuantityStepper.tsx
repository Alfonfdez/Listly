import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useQuantityStepperInput } from '../hooks/useQuantityStepperInput';
import { BUTTON_BORDER_RADIUS, fieldSurface } from './componentStyles';
import QuantityStepperButton from './QuantityStepperButton';
import QuantityStepperValue from './QuantityStepperValue';
import { MAX_QUANTITY } from '../constants/types';
import { ICONS } from '../constants/icons';
import { FIELD_HEIGHT, QUANTITY_STEPPER_METRICS } from '../constants/layout';
import { TYPE_SCALE } from '../constants/typography';
import { scaledControlHeight } from '../utils/formatters';

interface Props {
  value: number;
  onChange: (value: number) => void;
  label: string;
  decrementLabel: string;
  incrementLabel: string;
  /** Narrower buttons/gaps so three numeric fields fit on one row in the edit modal. */
  compact?: boolean;
}

export default function QuantityStepper({
  value,
  onChange,
  label,
  decrementLabel,
  incrementLabel,
  compact = false,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const { fontScale } = useWindowDimensions();
  const controlHeight = scaledControlHeight(fs(TYPE_SCALE.control), fontScale, FIELD_HEIGHT);
  const valueHeight = Math.max(
    QUANTITY_STEPPER_METRICS.valueHeight,
    controlHeight - QUANTITY_STEPPER_METRICS.valueVerticalInset,
  );
  const {
    inputRef,
    text,
    apply,
    changeText,
    handleFocus,
    handleBlur,
    handleSubmitEditing,
  } = useQuantityStepperInput(value, onChange);

  return (
    <View style={[styles.row, compact && styles.rowCompact, fieldSurface(c), { height: controlHeight }]}>
      <QuantityStepperButton
        icon={ICONS.minus}
        accessibilityLabel={decrementLabel}
        disabled={value <= 0}
        compact={compact}
        onPress={() => apply(value - 1)}
      />
      <QuantityStepperValue
        inputRef={inputRef}
        value={text}
        label={label}
        width={fs(QUANTITY_STEPPER_METRICS.valueWidth) * fontScale}
        height={valueHeight}
        onChangeText={changeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onSubmitEditing={handleSubmitEditing}
      />
      <QuantityStepperButton
        icon={ICONS.plus}
        accessibilityLabel={incrementLabel}
        disabled={value >= MAX_QUANTITY}
        compact={compact}
        onPress={() => apply(value + 1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: QUANTITY_STEPPER_METRICS.rowPadding,
  },
  rowCompact: {
    paddingHorizontal: QUANTITY_STEPPER_METRICS.compactRowPadding,
  },
});
