import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { CARD_BORDER_RADIUS, PRESSED_STYLE } from './componentStyles';
import type { IconName } from '../constants/types';

interface Props {
  size: number;
  icon: IconName;
  iconSize: number;
  backgroundColor: string;
  borderColor: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Dashed add-photo tile used by the photo section. */
export default function PhotoSectionAddTile({
  size,
  icon,
  iconSize,
  backgroundColor,
  borderColor,
  accessibilityLabel,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.tile,
        { width: size, height: size, backgroundColor, borderColor },
        pressed && PRESSED_STYLE,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={icon} size={iconSize} color={c.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
