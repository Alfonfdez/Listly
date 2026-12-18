import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useFontSize } from '../hooks/useFontSize';
import { FIELD_HEIGHT } from '../constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import type { CurrencyId } from '../constants/currencies';
import type { AmountFormat } from '../constants/types';
import FormField from './FormField';
import { ItemLineTotal, lineTotalSlotWidth } from './ItemFields';

interface Props {
  label: string;
  wideTotal: boolean;
  amountMinor: number | null;
  quantity: number;
  currency: CurrencyId;
  amountFormat: AmountFormat;
}

/** Line-total field for the numeric item form, fixed-width or stretched. */
export default function ItemFormTotalField({
  label,
  wideTotal,
  amountMinor,
  quantity,
  currency,
  amountFormat,
}: Props) {
  const fs = useFontSize();
  const { fontScale } = useWindowDimensions();

  return (
    <FormField
      label={label}
      style={wideTotal
        ? styles.totalFieldWide
        : {
          width: lineTotalSlotWidth(currency, fs, fontScale),
          flexShrink: 0,
        }}
    >
      <View style={styles.totalValueBox}>
        <ItemLineTotal
          amountMinor={amountMinor}
          quantity={quantity}
          fontSize={fs(TYPE_SCALE.control)}
          currency={currency}
          amountFormat={amountFormat}
          style={styles.totalValue}
        />
      </View>
    </FormField>
  );
}

const styles = StyleSheet.create({
  totalFieldWide: {
    alignSelf: 'stretch',
  },
  totalValueBox: {
    height: FIELD_HEIGHT,
    justifyContent: 'center',
  },
  totalValue: {
    width: '100%',
    fontWeight: FONT_WEIGHT.bold,
  },
});
