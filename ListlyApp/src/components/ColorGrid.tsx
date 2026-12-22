import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TRANSPARENT } from '../constants/themes';
import { contrastInk } from '../utils/color';
import { QUICK_COLORS, QUICK_COLOR_LABELS } from '../constants/listColors';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { COLOR_SWATCH_SIZE } from './componentStyles';
import ColorSwatchButton from './ColorSwatchButton';
import { SPACING } from '../constants/layout';

interface Props {
  selectedColor: string | null;
  customColor: string | null;
  onSelect: (color: string) => void;
  onOpenPicker: () => void;
}

export default function ColorGrid({ selectedColor, customColor, onSelect, onOpenPicker }: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  const labelFor = (color: string): string => {
    const key = QUICK_COLOR_LABELS[color];
    const value = key ? labels[key] : undefined;
    return typeof value === 'string' ? value : color;
  };

  return (
    <View style={styles.row}>
      {QUICK_COLORS.map(color => (
        <ColorSwatchButton
          key={color}
          color={color}
          selected={selectedColor === color}
          accessibilityLabel={labelFor(color)}
          onPress={() => onSelect(color)}
        />
      ))}
      {customColor && (
        <ColorSwatchButton
          color={customColor}
          selected={selectedColor === customColor}
          accessibilityLabel={labels.color_custom}
          onPress={() => onSelect(customColor)}
        />
      )}
      <TouchableOpacity
        style={[styles.circle, { backgroundColor: c.textSecondary }]}
        onPress={onOpenPicker}
        accessibilityRole="button"
        accessibilityLabel={labels.color_grid_more}
      >
        <Ionicons name={ICONS.plus} size={ICON_SIZES.sm} color={contrastInk(c.textSecondary)} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: SPACING.smMid,
    alignItems: 'center',
  },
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
