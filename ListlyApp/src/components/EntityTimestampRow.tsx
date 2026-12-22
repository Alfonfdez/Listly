import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ICON_SIZES } from '../constants/icons';
import { FONT_WEIGHT } from '../constants/typography';
import type { IconName } from '../constants/types';
import { SPACING } from '../constants/layout';

interface Props {
  icon: IconName;
  testID: string;
  text: string;
  color: string;
  fontSize: number;
}

/** Decorative icon + timestamp text row. */
export default function EntityTimestampRow({
  icon,
  testID,
  text,
  color,
  fontSize,
}: Props) {
  return (
    <View style={styles.row}>
      <Ionicons
        name={icon}
        size={ICON_SIZES.meta}
        color={color}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <Text testID={testID} style={[styles.text, { color, fontSize }]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  text: {
    flexShrink: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
});
