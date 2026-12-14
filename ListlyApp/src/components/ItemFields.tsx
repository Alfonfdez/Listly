import { TextInput, Text, StyleSheet, useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { BUTTON_BORDER_RADIUS } from './componentStyles';
import { formatAmount, lineTotalMinor, type AmountFormatOptions } from '../utils/numeric';
import { AMOUNT_FORMATS, MAX_ITEM_NAME_LENGTH, MAX_ITEM_NOTE_LENGTH, type AmountFormat } from '../constants/types';
import { EDIT_ITEM_NAME_LINES, LINE_TOTAL_SLOT_WIDTH } from '../constants/layout';
import { CURRENCY_NONE, currencySuffixWidth, type CurrencyId } from '../constants/currencies';
import CharCounter from './CharCounter';
import QuantityStepper from './QuantityStepper';
import { toSingleLine } from '../utils/text';
import { TYPE_SCALE } from '../constants/typography';

interface ItemNameFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  accessibilityLabel: string;
  style: StyleProp<TextStyle>;
  returnKeyType?: 'done';
  onSubmitEditing?: () => void;
  autoFocus?: boolean;
  // Edit modal: a 2-line name with internal vertical scrolling. The add bar
  // keeps the single-line input so Enter can still submit.
  multiline?: boolean;
  /** The label row can host the counter instead (FormField `right`). */
  showCounter?: boolean;
  /** Read by screen readers after the label; not rendered. */
  accessibilityHint?: string;
}

export function ItemNameField({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
  style,
  returnKeyType,
  onSubmitEditing,
  autoFocus,
  multiline = false,
  showCounter = true,
  accessibilityHint,
}: ItemNameFieldProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <>
      <TextInput
        value={value}
        onChangeText={text => onChangeText(toSingleLine(text))}
        maxLength={MAX_ITEM_NAME_LENGTH}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        autoFocus={autoFocus}
        multiline={multiline}
        numberOfLines={multiline ? EDIT_ITEM_NAME_LINES : undefined}
        textAlignVertical={multiline ? 'top' : undefined}
        scrollEnabled={multiline ? true : undefined}
        style={[styles.input, { color: c.text, fontSize: fs(TYPE_SCALE.control) }, style]}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
      />
      {showCounter ? <CharCounter current={value.length} max={MAX_ITEM_NAME_LENGTH} /> : null}
    </>
  );
}

interface ItemAmountFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  style: StyleProp<TextStyle>;
}

export function ItemAmountField({ value, onChangeText, onFocus, onBlur, style }: ItemAmountFieldProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      onFocus={onFocus}
      onBlur={onBlur}
      keyboardType="decimal-pad"
      placeholder={labels.item_amount_label}
      placeholderTextColor={c.textSecondary}
      style={[styles.input, { color: c.text, fontSize: fs(TYPE_SCALE.control) }, style]}
      accessibilityLabel={labels.item_amount_label}
    />
  );
}

interface ItemQuantityFieldProps {
  value: number;
  onChange: (value: number) => void;
  compact?: boolean;
}

export function ItemQuantityField({ value, onChange, compact }: ItemQuantityFieldProps) {
  const labels = useLabels();

  return (
    <QuantityStepper
      value={value}
      onChange={onChange}
      compact={compact}
      label={labels.item_quantity_label}
      decrementLabel={`${labels.item_quantity_label} -`}
      incrementLabel={`${labels.item_quantity_label} +`}
    />
  );
}

interface ItemNoteFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  style: StyleProp<TextStyle>;
  numberOfLines?: number;
  /** The label row can host the counter instead (FormField `right`). */
  showCounter?: boolean;
  /** Read by screen readers after the label; not rendered. */
  accessibilityHint?: string;
  /** Fired when the field gains focus (used to scroll it above the keyboard). */
  onFocus?: () => void;
}

export function ItemNoteField({
  value,
  onChangeText,
  style,
  numberOfLines,
  showCounter = true,
  accessibilityHint,
  onFocus,
}: ItemNoteFieldProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        maxLength={MAX_ITEM_NOTE_LENGTH}
        placeholder={labels.item_note_label}
        placeholderTextColor={c.textSecondary}
        multiline
        numberOfLines={numberOfLines}
        textAlignVertical="top"
        onFocus={onFocus}
        style={[styles.input, { color: c.text, fontSize: fs(TYPE_SCALE.control) }, style]}
        accessibilityLabel={labels.item_note_label}
        accessibilityHint={accessibilityHint}
      />
      {showCounter ? <CharCounter current={value.length} max={MAX_ITEM_NOTE_LENGTH} /> : null}
    </>
  );
}

/** Fixed width of the line-total slot for a formatted amount plus currency suffix. */
export function lineTotalSlotWidth(
  currency: CurrencyId | undefined,
  fs: (size: number) => number,
  fontScale: number,
): number {
  return (fs(LINE_TOTAL_SLOT_WIDTH) + fs(currencySuffixWidth(currency ?? CURRENCY_NONE))) * fontScale;
}

interface ItemLineTotalProps {
  amountMinor: number | null;
  quantity: number;
  fontSize: number;
  currency?: CurrencyId;
  amountFormat?: AmountFormat;
  /** Keep a fixed slot so a long total never squeezes neighbouring fields. */
  fixedSlot?: boolean;
  style?: StyleProp<TextStyle>;
}

export function ItemLineTotal({
  amountMinor,
  quantity,
  fontSize,
  currency = CURRENCY_NONE,
  amountFormat,
  fixedSlot = true,
  style,
}: ItemLineTotalProps) {
  const { activeColors: c } = useConfig();
  const { fontScale } = useWindowDimensions();
  const fs = useFontSize();
  const labels = useLabels();
  const format: Required<AmountFormatOptions> = {
    currency,
    amountFormat: amountFormat ?? AMOUNT_FORMATS.plain,
  };
  const total = formatAmount(lineTotalMinor(amountMinor, quantity), format);
  const slotStyle: TextStyle | null = fixedSlot
    ? {
      // `fontScale` covers the OS text scaling applied to Text on Android.
      width: lineTotalSlotWidth(currency, fs, fontScale),
      flexShrink: 0,
      textAlign: 'right',
      fontVariant: ['tabular-nums'],
    }
    : null;

  return (
    <Text
      numberOfLines={fixedSlot ? 1 : undefined}
      style={[{ color: c.text, fontSize }, slotStyle, style]}
      accessibilityLabel={`${labels.item_line_total_label}: ${total}`}
    >
      {total}
    </Text>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 12,
  },
});
