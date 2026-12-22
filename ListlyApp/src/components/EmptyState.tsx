import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import type { IconName } from '../constants/types';
import { TYPE_SCALE } from '../constants/typography';
import { EMPTY_ICON_SIZE } from './componentStyles';
import { SPACING } from '../constants/layout';

interface Props {
  icon?: IconName;
  message: string;
  hint?: string;
}

export default function EmptyState({ icon, message, hint }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.container}>
      {icon && <Ionicons name={icon} size={EMPTY_ICON_SIZE} color={c.textSecondary} />}
      <Text style={[styles.text, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.subtitle) }]}>{message}</Text>
      {hint && (
        <Text style={[styles.hint, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.label) }]}>{hint}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xxxl,
  },
  text: {
    textAlign: 'center',
  },
  hint: {
    textAlign: 'center',
  },
});
