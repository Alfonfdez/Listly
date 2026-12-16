import { Text, useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { formatAmount, lineTotalMinor, type AmountFormatOptions } from '../../utils/numeric';
import { AMOUNT_FORMATS, type AmountFormat } from '../../constants/types';
import { LINE_TOTAL_SLOT_WIDTH } from '../../constants/layout';
import { CURRENCY_NONE, currencySuffixWidth, type CurrencyId } from '../../constants/currencies';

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
