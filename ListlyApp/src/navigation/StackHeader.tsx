import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import type { IconName } from '../constants/types';
import { ICON_SIZES } from '../constants/icons';
import DrawerMenuButton from '../components/DrawerMenuButton';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

export const HeaderTitle = memo(function HeaderTitle({ icon, title }: { icon?: IconName; title: string }) {
  const fs = useFontSize();
  const { activeColors: c } = useConfig();
  return (
    <View style={styles.headerTitleRow}>
      {icon ? <Ionicons name={icon} size={ICON_SIZES.md} color={c.text} /> : null}
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[styles.headerTitleText, { color: c.text, fontSize: fs(TYPE_SCALE.headerTitle) }]}
      >
        {title}
      </Text>
    </View>
  );
});

export const StackHeaderLeft = memo(function StackHeaderLeft() {
  const labels = useLabels();
  return <DrawerMenuButton accessibilityLabel={labels.home_open_menu} />;
});

const styles = StyleSheet.create({
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    flexShrink: 1,
    maxWidth: '100%',
    paddingHorizontal: SPACING.sm,
  },
  headerTitleText: {
    flexShrink: 1,
    minWidth: 0,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
