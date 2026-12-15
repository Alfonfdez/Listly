import { type ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { withAlpha } from '../../utils/color';
import { effectiveTextScale } from '../../utils/formatters';
import { ALPHA_SELECTED, BUTTON_BORDER_RADIUS, PRESSED_OPACITY } from '../componentStyles';
import { TRANSPARENT } from '../../constants/themes';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';

export const STACKED_SELECTOR_FONT_SCALE = 1.5;

export interface Option<T extends string = string> {
  label: string;
  value: T;
  icon?: ReactNode;
}

interface Props<T extends string> {
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

export default function SelectorInline<T extends string>({ options, selected, onSelect }: Props<T>) {
  const { config, activeColors: c } = useConfig();
  const fs = useFontSize();
  const { fontScale } = useWindowDimensions();
  const stacked = effectiveTextScale(config.textSize, fontScale) > STACKED_SELECTOR_FONT_SCALE;

  return (
    <View style={[styles.row, stacked && styles.rowStacked]}>
      {options.map(option => {
        const isSelected = option.value === selected;
        return (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.option,
              stacked && styles.optionStacked,
              {
                borderColor: isSelected ? c.primary : c.border,
                backgroundColor: isSelected ? withAlpha(c.primary, ALPHA_SELECTED) : TRANSPARENT,
              },
            ]}
            onPress={() => onSelect(option.value)}
            activeOpacity={PRESSED_OPACITY}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option.label}
          >
            {option.icon ? <View style={styles.iconWrap}>{option.icon}</View> : null}
            <Text
              style={[styles.label, { color: isSelected ? c.primary : c.text, fontSize: fs(TYPE_SCALE.body) }]}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  rowStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  optionStacked: {
    flex: 0,
    alignSelf: 'stretch',
  },
  label: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  iconWrap: {
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
