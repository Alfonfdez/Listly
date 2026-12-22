import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useFontSize } from '../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, DISABLED_STYLE } from './componentStyles';
import { ICON_SIZES } from '../constants/icons';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import type { IconName } from '../constants/types';
import { SPACING } from '../constants/layout';

interface Props {
  label: string;
  accessibilityLabel: string;
  icon: IconName;
  iconColor: string;
  textColor: string;
  borderColor: string;
  backgroundColor?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
}

/** Button used by the selection action bar (delete/pin/cancel). */
export default function SelectionActionButton({
  label,
  accessibilityLabel,
  icon,
  iconColor,
  textColor,
  borderColor,
  backgroundColor,
  disabled,
  style,
  onPress,
  onLayout,
}: Props) {
  const fs = useFontSize();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      onLayout={onLayout}
      style={[
        styles.button,
        style,
        backgroundColor ? { backgroundColor, borderColor } : { borderColor },
        disabled && DISABLED_STYLE,
      ]}
      accessibilityRole="button"
      accessibilityState={disabled === undefined ? undefined : { disabled }}
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={icon} size={ICON_SIZES.md} color={iconColor} />
      <Text style={[textWeightStyles.semibold, { color: textColor, fontSize: fs(TYPE_SCALE.body) }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xsMid,
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.mdMid,
    paddingVertical: SPACING.smMid,
  },
});
