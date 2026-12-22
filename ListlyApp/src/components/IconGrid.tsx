import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { TRANSPARENT } from '../constants/themes';
import { contrastInk } from '../utils/color';
import { CARD_BORDER_RADIUS } from './componentStyles';
import type { IconName } from '../constants/types';
import { ICON_SIZES } from '../constants/icons';
import { SPACING } from '../constants/layout';

interface Props {
  options: IconName[];
  selected: IconName;
  color: string;
  onSelect: (icon: IconName) => void;
}

export default function IconGrid({ options, selected, color, onSelect }: Props) {
  const { activeColors: c } = useConfig();

  return (
    <View style={styles.grid}>
      {options.map(option => {
        const isSelected = option === selected;
        return (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            accessibilityRole="button"
            accessibilityLabel={option}
            accessibilityState={{ selected: isSelected }}
            style={[
              styles.iconOption,
              {
                borderColor: isSelected ? color : TRANSPARENT,
                backgroundColor: isSelected ? color : c.surface,
              },
            ]}
          >
            <Ionicons
              name={option}
              size={ICON_SIZES.md}
              color={isSelected ? contrastInk(color) : c.text}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  iconOption: {
    width: 44,
    height: 44,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
