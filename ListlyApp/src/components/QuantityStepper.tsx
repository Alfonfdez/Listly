import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { clampQuantity } from '../utils/numeric';
import { QUANTITY_MAX_DIGITS, quantityFromDigits, sanitizeQuantityDigits } from '../utils/quantityInput';
import { BUTTON_BORDER_RADIUS, HIT_SLOP, fieldSurface } from './componentStyles';
import { MAX_QUANTITY } from '../constants/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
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
  buttonSize: 32,
  compactButtonWidth: 24,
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
      <TouchableOpacity
        onPress={() => apply(value - 1)}
        disabled={value <= 0}
        style={[styles.button, compact && styles.buttonCompact]}
        accessibilityRole="button"
        accessibilityLabel={decrementLabel}
        hitSlop={HIT_SLOP}
      >
        <Ionicons name={ICONS.minus} size={ICON_SIZES.sm} color={value <= 0 ? c.textSecondary : c.text} />
      </TouchableOpacity>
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
      <TouchableOpacity
        onPress={() => apply(value + 1)}
        disabled={value >= MAX_QUANTITY}
        style={[styles.button, compact && styles.buttonCompact]}
        accessibilityRole="button"
        accessibilityLabel={incrementLabel}
        hitSlop={HIT_SLOP}
      >
        <Ionicons name={ICONS.plus} size={ICON_SIZES.sm} color={value >= MAX_QUANTITY ? c.textSecondary : c.text} />
      </TouchableOpacity>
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
  button: {
    width: STEPPER_METRICS.buttonSize,
    height: STEPPER_METRICS.buttonSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonCompact: {
    width: STEPPER_METRICS.compactButtonWidth,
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
