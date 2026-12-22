import { type ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { withAlpha } from '../../utils/color';
import {
  ALPHA_SELECTED,
  BUTTON_BORDER_RADIUS,
  PRESSED_OPACITY,
  STACKED_CONTROL,
} from '../componentStyles';
import { TRANSPARENT } from '../../constants/themes';
import { TYPE_SCALE } from '../../constants/typography';
import { textWeightStyles } from '../textStyles';
import { SPACING } from '../../constants/layout';

interface Props {
  label: string;
  selected: boolean;
  stacked: boolean;
  onPress: () => void;
  icon?: ReactNode;
}

/** One option button of the inline selector row. */
export default function SelectorInlineOption({
  label,
  selected,
  stacked,
  onPress,
  icon,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      style={[
        styles.option,
        stacked && styles.optionStacked,
        {
          borderColor: selected ? c.primary : c.border,
          backgroundColor: selected ? withAlpha(c.primary, ALPHA_SELECTED) : TRANSPARENT,
        },
      ]}
      onPress={onPress}
      activeOpacity={PRESSED_OPACITY}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
    >
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <Text
        style={[textWeightStyles.semibold, { color: selected ? c.primary : c.text, fontSize: fs(TYPE_SCALE.body) }]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xsMid,
    paddingVertical: SPACING.smMid,
    paddingHorizontal: SPACING.sm,
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  optionStacked: {
    ...STACKED_CONTROL,
  },
  iconWrap: {
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
