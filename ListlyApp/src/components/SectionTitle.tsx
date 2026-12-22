import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import type { IconName } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { ICON_SIZES } from '../constants/icons';
import { SPACING } from '../constants/layout';

interface Props {
  icon: IconName;
  label: string;
}

export default function SectionTitle({ icon, label }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={ICON_SIZES.xxs} color={c.textSecondary} />
      <Text style={[styles.title, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMid,
    marginTop: SPACING.sm,
  },
  title: {
    fontWeight: FONT_WEIGHT.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
