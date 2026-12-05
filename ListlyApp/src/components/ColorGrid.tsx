import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TRANSPARENT } from '../constants/themes';
import { contrastInk } from '../utils/color';
import { QUICK_COLORS, QUICK_COLOR_LABELS } from '../constants/listColors';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';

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
      {QUICK_COLORS.map((color) => {
        const isSelected = selectedColor === color;
        return (
          <TouchableOpacity
            key={color}
            style={[
              styles.circle,
              { backgroundColor: color },
              isSelected && { borderWidth: 3, borderColor: c.text },
            ]}
            onPress={() => onSelect(color)}
            accessibilityRole="button"
            accessibilityLabel={labelFor(color)}
            accessibilityState={{ selected: isSelected }}
          >
            {isSelected && (
              <Ionicons name={ICONS.checkmark} size={ICON_SIZES.xxs} color={contrastInk(color)} />
            )}
          </TouchableOpacity>
        );
      })}
      {customColor && (
        <TouchableOpacity
          style={[
            styles.circle,
            { backgroundColor: customColor },
            selectedColor === customColor && { borderWidth: 3, borderColor: c.text },
          ]}
          onPress={() => onSelect(customColor)}
          accessibilityRole="button"
          accessibilityLabel={labels.color_custom}
          accessibilityState={{ selected: selectedColor === customColor }}
        >
          {selectedColor === customColor && (
            <Ionicons name={ICONS.checkmark} size={ICON_SIZES.xxs} color={contrastInk(customColor)} />
          )}
        </TouchableOpacity>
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

const SWATCH_SIZE = 36;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  circle: {
    width: SWATCH_SIZE,
    height: SWATCH_SIZE,
    borderRadius: SWATCH_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: TRANSPARENT,
  },
});
