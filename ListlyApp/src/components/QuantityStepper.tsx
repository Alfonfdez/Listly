import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useQuantityStepperInput } from '../hooks/useQuantityStepperInput';
import { BUTTON_BORDER_RADIUS, fieldSurface } from './componentStyles';
import QuantityStepperButton from './QuantityStepperButton';
import QuantityStepperValue from './QuantityStepperValue';
import { MAX_QUANTITY } from '../constants/types';
import { ICONS } from '../constants/icons';
import { FIELD_HEIGHT } from '../constants/layout';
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

/** Stepper geometry: a 44px value slot with 32px step buttons (24 compact). */
const STEPPER_METRICS = {
  valueWidth: 44,
  valueHeight: 32,
  valueVerticalInset: 8,
  rowPadding: 4,
  compactRowPadding: 2,
} as const;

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
  const valueHeight = Math.max(STEPPER_METRICS.valueHeight, controlHeight - STEPPER_METRICS.valueVerticalInset);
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
        width={fs(STEPPER_METRICS.valueWidth) * fontScale}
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
    paddingHorizontal: STEPPER_METRICS.rowPadding,
  },
  rowCompact: {
    paddingHorizontal: STEPPER_METRICS.compactRowPadding,
  },
});
