import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { clampQuantity } from '../utils/numeric';
import { QUANTITY_MAX_DIGITS, quantityFromDigits, sanitizeQuantityDigits } from '../utils/quantityInput';
import { BUTTON_BORDER_RADIUS, fieldSurface } from './componentStyles';
import QuantityStepperButton from './QuantityStepperButton';
import { MAX_QUANTITY } from '../constants/types';
import { ICONS } from '../constants/icons';
import { FIELD_HEIGHT } from '../constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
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
  const inputRef = useRef<TextInput>(null);
  const focused = useRef(false);
  // `text` allows the field to be empty while typing; it normalises on blur.
  const [text, setText] = useState(String(value));

  useEffect(() => {
    if (!focused.current) setText(String(value));
  }, [value]);

  const apply = (next: number) => {
    const clamped = clampQuantity(next);
    setText(String(clamped));
    onChange(clamped);
  };

  const changeText = (raw: string) => {
    const digits = sanitizeQuantityDigits(raw);
    setText(digits);
    onChange(quantityFromDigits(digits));
  };

  const blur = () => {
    focused.current = false;
    setText(String(value));
    inputRef.current?.blur();
  };

  return (
    <View style={[styles.row, compact && styles.rowCompact, fieldSurface(c), { height: controlHeight }]}>
      <QuantityStepperButton
        icon={ICONS.minus}
        accessibilityLabel={decrementLabel}
        disabled={value <= 0}
        compact={compact}
        onPress={() => apply(value - 1)}
      />
      <TextInput
        ref={inputRef}
        value={text}
        onChangeText={changeText}
        onFocus={() => { focused.current = true; }}
        onBlur={() => {
          focused.current = false;
          setText(String(value));
        }}
        onSubmitEditing={blur}
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={QUANTITY_MAX_DIGITS}
        selectTextOnFocus
        returnKeyType="done"
        accessibilityLabel={label}
        accessibilityValue={{ text: String(value) }}
        style={[
          styles.value,
          {
            color: c.text,
            fontSize: fs(TYPE_SCALE.control),
            width: fs(STEPPER_METRICS.valueWidth) * fontScale,
            height: valueHeight,
          },
        ]}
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
  value: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHT.semibold,
    paddingHorizontal: 0,
    paddingVertical: 0,
    textAlignVertical: 'center',
    fontVariant: ['tabular-nums'],
  },
});
