import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import type { Item } from '../database/types';
import { formatAmount, type AmountFormatOptions } from '../utils/numeric';
import { ItemLineTotal } from './ItemFields';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

interface Props {
  item: Item;
  format: Required<AmountFormatOptions>;
  wideNumeric: boolean;
  isDone: boolean;
}

/** Amount x quantity detail and line total for a numeric item row. */
export default function ItemRowNumericDetails({
  item,
  format,
  wideNumeric,
  isDone,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={wideNumeric ? styles.numericStack : styles.numericRow}>
      <Text
        numberOfLines={wideNumeric ? 2 : 1}
        style={[
          styles.numericDetail,
          wideNumeric && styles.numericDetailWide,
          { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) },
        ]}
      >
        {`${formatAmount(item.amount_minor, format)} × ${item.quantity}`}
      </Text>
      <ItemLineTotal
        amountMinor={item.amount_minor}
        quantity={item.quantity}
        fontSize={fs(TYPE_SCALE.body)}
        currency={format.currency}
        amountFormat={format.amountFormat}
        style={[styles.numericTotal, { color: isDone ? c.textSecondary : c.text }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  numericRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
    gap: SPACING.sm,
  },
  numericStack: {
    alignItems: 'flex-end',
    marginTop: SPACING.xs,
    gap: SPACING.xs,
  },
  numericDetail: {
    flexShrink: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
  numericDetailWide: {
    alignSelf: 'stretch',
    flexShrink: 0,
  },
  numericTotal: {
    fontWeight: FONT_WEIGHT.bold,
    maxWidth: '100%',
  },
});
