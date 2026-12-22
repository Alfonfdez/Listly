import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { TRANSPARENT } from '../constants/themes';
import { contrastInk } from '../utils/color';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { COLOR_SWATCH_SIZE } from './componentStyles';

interface Props {
  color: string;
  selected: boolean;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Circular quick/custom color swatch button. */
export default function ColorSwatchButton({
  color,
  selected,
  accessibilityLabel,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <TouchableOpacity
      style={[
        styles.circle,
        { backgroundColor: color },
        selected && { borderWidth: 3, borderColor: c.text },
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
    >
      {selected && (
        <Ionicons name={ICONS.checkmark} size={ICON_SIZES.xxs} color={contrastInk(color)} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: COLOR_SWATCH_SIZE,
    height: COLOR_SWATCH_SIZE,
    borderRadius: COLOR_SWATCH_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: TRANSPARENT,
  },
});
