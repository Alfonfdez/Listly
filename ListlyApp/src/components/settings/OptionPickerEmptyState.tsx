import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { ICON_SIZES } from '../../constants/icons';
import { SPACING } from '../../constants/layout';
import { TYPE_SCALE } from '../../constants/typography';
import type { IconName } from '../../constants/types';
import { textWeightStyles } from '../textStyles';

interface Props {
  icon: IconName;
  message: string;
  hint?: string;
}

/** Compact empty state shown inside a picker when no options are visible. */
export default function OptionPickerEmptyState({ icon, message, hint }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={ICON_SIZES.hero} color={c.textSecondary} />
      <Text
        style={[
          textWeightStyles.medium,
          styles.message,
          { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) },
        ]}
      >
        {message}
      </Text>
      {hint ? (
        <Text style={[styles.hint, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xxl,
  },
  message: {
    textAlign: 'center',
  },
  hint: {
    textAlign: 'center',
  },
});
