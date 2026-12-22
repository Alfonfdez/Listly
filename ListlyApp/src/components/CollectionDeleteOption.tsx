import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import {
  CARD_BORDER_RADIUS,
  MODAL_OPTION_ROW,
  OPTION_ICON_BADGE_SIZE,
  PRESSED_STYLE,
  fieldSurface,
} from './componentStyles';
import { ICON_SIZES } from '../constants/icons';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import type { IconName } from '../constants/types';

interface Props {
  icon: IconName;
  color: string;
  label: string;
  onPress: () => void;
}

/** Option row used by the collection delete modal. */
export default function CollectionDeleteOption({
  icon,
  color,
  label,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.option,
        fieldSurface(c),
        pressed && PRESSED_STYLE,
      ]}
    >
      <View style={[styles.optionIcon, fieldSurface(c)]}>
        <Ionicons name={icon} size={ICON_SIZES.xs} color={color} />
      </View>
      <Text style={[textWeightStyles.medium, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    ...MODAL_OPTION_ROW,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 1,
  },
  optionIcon: {
    width: OPTION_ICON_BADGE_SIZE,
    height: OPTION_ICON_BADGE_SIZE,
    borderRadius: OPTION_ICON_BADGE_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
