import { type ReactNode } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { withAlpha } from '../utils/color';
import { ALPHA_TINT, PRESSED_OPACITY } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import { pickerStyles } from './pickerRowStyles';

export { pickerStyles };

export interface PickerRowProps {
  label: string;
  selected?: boolean;
  selectedTint?: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Optional second line under the label, e.g. what an action does. */
  description?: string;
  /** Colors the label red (destructive rows). */
  destructive?: boolean;
  onLayout?: (event: LayoutChangeEvent) => void;
}

export function PickerRow({
  label,
  selected = false,
  selectedTint = false,
  onPress,
  accessibilityLabel,
  leading,
  trailing,
  style,
  description,
  destructive = false,
  onLayout,
}: PickerRowProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        pickerStyles.row,
        { borderBottomColor: c.border },
        selected && selectedTint && { backgroundColor: withAlpha(c.primary, ALPHA_TINT) },
        style,
      ]}
      activeOpacity={PRESSED_OPACITY}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel}
      onLayout={onLayout}
    >
      {leading}
      <View style={pickerStyles.text}>
        <Text
          style={[
            textWeightStyles.semibold,
            { color: destructive ? c.red : selected ? c.primary : c.text, fontSize: fs(TYPE_SCALE.control) },
          ]}
          numberOfLines={2}
        >
          {label}
        </Text>
        {description ? (
          <Text
            style={[pickerStyles.description, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}
            numberOfLines={4}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {trailing}
    </TouchableOpacity>
  );
}
