import { ITEM_FORM_TEST_IDS } from '../constants/testIds';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { contrastInk, withAlpha } from '../utils/color';
import { ALPHA_HAIRLINE } from './componentStyles';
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
  const { activeColors: c } = useConfig();

  return (
    <View
      testID={ITEM_FORM_TEST_IDS.entityIconBadge}
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          // A hairline keeps the circle visible when the entity colour is close
          // to the page (the glyph already uses the contrast ink).
          borderColor: withAlpha(c.textSecondary, ALPHA_HAIRLINE),
        },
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
    borderWidth: 1,
  },
});
