import { MODAL_TEST_IDS } from '../constants/testIds';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { withAlpha } from '../utils/color';
import { ALPHA_TINT, CARD_BORDER_RADIUS } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { MODAL_TONES, type IconName, type ModalTone } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

export type { ModalTone } from '../constants/types';

interface Props {
  icon?: IconName;
  title: string;
  subtitle?: string;
  tone?: ModalTone;
  style?: StyleProp<ViewStyle>;
}

const BADGE_SIZE = 32;

/**
 * Standard dialog header: a tinted icon badge followed by a centered title and
 * an optional centered subtitle. The badge is hidden from screen readers; the
 * title is the dialog's name.
 */
export default function ModalHeader({
  icon = ICONS.info,
  title,
  subtitle,
  tone = MODAL_TONES.primary,
  style,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  const toneColors: Record<ModalTone, string> = {
    [MODAL_TONES.primary]: c.primary,
    [MODAL_TONES.accent]: c.accent,
    [MODAL_TONES.warning]: c.warning,
    [MODAL_TONES.danger]: c.red,
    [MODAL_TONES.neutral]: c.textSecondary,
  };
  const color = toneColors[tone];

  return (
    <View style={[styles.wrap, style]}>
      <View testID={MODAL_TEST_IDS.headerRow} style={styles.titleRow}>
        <View
          testID={MODAL_TEST_IDS.headerBadge}
          style={[styles.badge, { backgroundColor: withAlpha(color, ALPHA_TINT) }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Ionicons name={icon} size={ICON_SIZES.sm} color={color} />
        </View>
        <Text
          testID={MODAL_TEST_IDS.headerTitle}
          numberOfLines={2}
          style={[styles.title, { color: c.text, fontSize: fs(TYPE_SCALE.heading) }]}
        >
          {title}
        </Text>
      </View>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.label) }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: SPACING.xxs,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.smMid,
  },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: CARD_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flexShrink: 1,
    fontWeight: FONT_WEIGHT.bold,
    textAlign: 'center',
  },
  subtitle: {
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
    marginTop: SPACING.xxs,
    paddingHorizontal: SPACING.sm,
  },
});
