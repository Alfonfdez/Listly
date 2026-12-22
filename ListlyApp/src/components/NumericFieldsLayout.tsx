import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  NUMERIC_FIELDS_VARIANTS,
  NUMERIC_LAYOUTS,
  type NumericFieldsVariant,
  type NumericLayout,
} from '../constants/types';
import { SPACING } from '../constants/layout';

interface Props {
  testID: string;
  variant: NumericFieldsVariant;
  layout: NumericLayout;
  amount: ReactNode;
  quantity: ReactNode;
  total: ReactNode;
}

const METRICS = {
  [NUMERIC_FIELDS_VARIANTS.add]: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
    alignItems: 'center' as const,
    stackAmountAlone: true,
    wrapStackedRow: true,
  },
  [NUMERIC_FIELDS_VARIANTS.form]: {
    gap: SPACING.xsMid,
    marginTop: 0,
    alignItems: 'flex-end' as const,
    stackAmountAlone: false,
    wrapStackedRow: false,
  },
} as const;

/** Shared inline/stacked/wide layout for the amount, quantity and total fields. */
export default function NumericFieldsLayout({
  testID,
  variant,
  layout,
  amount,
  quantity,
  total,
}: Props) {
  const metrics = METRICS[variant];
  const rowStyle = {
    flexDirection: 'row' as const,
    alignItems: metrics.alignItems,
    gap: metrics.gap,
  };
  const stackStyle = variant === NUMERIC_FIELDS_VARIANTS.add
    ? { gap: metrics.gap, marginTop: metrics.marginTop }
    : { gap: metrics.gap };
  const quantityRowStyle = metrics.wrapStackedRow
    ? { ...rowStyle, flexWrap: 'wrap' as const, rowGap: metrics.gap }
    : rowStyle;

  if (layout === NUMERIC_LAYOUTS.inline) {
    return (
      <View
        testID={testID}
        style={variant === NUMERIC_FIELDS_VARIANTS.add ? [rowStyle, { marginTop: metrics.marginTop }] : rowStyle}
      >
        {amount}
        {quantity}
        {total}
      </View>
    );
  }

  if (layout === NUMERIC_LAYOUTS.wide) {
    return (
      <View testID={testID} style={stackStyle}>
        {amount}
        {quantity}
        {total}
      </View>
    );
  }

  return (
    <View testID={testID} style={stackStyle}>
      {metrics.stackAmountAlone ? <View style={rowStyle}>{amount}</View> : amount}
      <View style={quantityRowStyle}>
        {quantity}
        <View style={styles.spacer} />
        {total}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  spacer: {
    flex: 1,
  },
});
