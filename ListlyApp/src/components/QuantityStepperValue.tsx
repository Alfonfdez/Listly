import { type RefObject } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { QUANTITY_MAX_DIGITS } from '../utils/quantityInput';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

interface Props {
  inputRef: RefObject<TextInput | null>;
  value: string;
  label: string;
  width: number;
  height: number;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onSubmitEditing: () => void;
}

/** Digits-only quantity value slot between the decrement/increment buttons. */
export default function QuantityStepperValue({
  inputRef,
  value,
  label,
  width,
  height,
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TextInput
      ref={inputRef}
      value={value}
      onChangeText={onChangeText}
      onFocus={onFocus}
      onBlur={onBlur}
      onSubmitEditing={onSubmitEditing}
      keyboardType="number-pad"
      inputMode="numeric"
      maxLength={QUANTITY_MAX_DIGITS}
      selectTextOnFocus
      returnKeyType="done"
      accessibilityLabel={label}
      accessibilityValue={{ text: value }}
      style={[
        styles.value,
        {
          color: c.text,
          fontSize: fs(TYPE_SCALE.control),
          width,
          height,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  value: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHT.semibold,
    paddingHorizontal: 0,
    paddingVertical: 0,
    textAlignVertical: 'center',
    fontVariant: ['tabular-nums'],
  },
});
