import { StyleSheet } from 'react-native';
import { useFontSize } from '../hooks/useFontSize';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import type { AmountFormatOptions } from '../utils/numeric';
import { ItemLineTotal } from './ItemFields';

interface Props {
  amountMinor: number | null;
  quantity: number;
  format: Required<AmountFormatOptions>;
  stacked: boolean;
}

/** Line total for the inline add-item numeric row. */
export default function AddItemLineTotal({
  amountMinor,
  quantity,
  format,
  stacked,
}: Props) {
  const fs = useFontSize();

  return (
    <ItemLineTotal
      amountMinor={amountMinor}
      quantity={quantity}
      fontSize={fs(TYPE_SCALE.control)}
      currency={format.currency}
      amountFormat={format.amountFormat}
      style={[styles.lineTotal, stacked && styles.stackedLineTotal]}
    />
  );
}

const styles = StyleSheet.create({
  lineTotal: {
    fontWeight: FONT_WEIGHT.bold,
    maxWidth: '100%',
  },
  stackedLineTotal: {
    marginLeft: 'auto',
  },
});
