import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { BLACK } from '../constants/themes';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { isWeb } from '../utils/platform';
import {
  FAB_BOTTOM_OFFSET,
  FAB_ELEVATION,
  FAB_SHADOW_OFFSET,
  FAB_SHADOW_OPACITY,
  FAB_SHADOW_RADIUS,
  FAB_SIZE,
  FAB_WEB_SHADOW,
} from './componentStyles';

interface Props {
  onPress: () => void;
  accessibilityLabel: string;
}

export default function Fab({ onPress, accessibilityLabel }: Props) {
  const { activeColors: c } = useConfig();
  return (
    <TouchableOpacity
      style={[styles.fab, { backgroundColor: c.primary }, isWeb ? fabShadowWeb : fabShadowNative]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={ICONS.plus} size={ICON_SIZES.xxl} color={c.background} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: FAB_BOTTOM_OFFSET,
    alignSelf: 'center',
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const fabShadowNative = {
  elevation: FAB_ELEVATION,
  shadowColor: BLACK,
  shadowOffset: FAB_SHADOW_OFFSET,
  shadowOpacity: FAB_SHADOW_OPACITY,
  shadowRadius: FAB_SHADOW_RADIUS,
};

const fabShadowWeb = {
  boxShadow: FAB_WEB_SHADOW,
};
