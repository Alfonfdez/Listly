import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { contrastInk } from '../utils/color';
import type { IconName } from '../constants/types';

interface Props {
  icon: string;
  color: string;
  size?: number;
  iconSize?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Solid entity-colour circular badge with a white or near-black icon chosen by
 * contrast, so the icon stays readable in both themes for any chosen colour.
 */
export default function EntityIconBadge({
  icon,
  color,
  size = 40,
  iconSize = 22,
  style,
}: Props) {
  return (
    <View
      testID="entity-icon-badge"
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        style,
      ]}
    >
      <Ionicons name={icon as IconName} size={iconSize} color={contrastInk(color)} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
