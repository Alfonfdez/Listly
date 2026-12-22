import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

interface Props {
  acknowledged: boolean;
  onToggle: () => void;
}

/** Unrecoverable-warning checkbox row of the lock list modal. */
export default function VaultAcknowledgeRow({ acknowledged, onToggle }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <TouchableOpacity
      style={styles.checkRow}
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: acknowledged }}
      accessibilityLabel={labels.vault_unrecoverable_warning}
    >
      <Ionicons
        name={acknowledged ? ICONS.checkboxFilled : ICONS.squareOutline}
        size={ICON_SIZES.md}
        color={acknowledged ? c.primary : c.textSecondary}
      />
      <Text style={[styles.checkText, { color: c.text, fontSize: fs(TYPE_SCALE.label) }]}>
        {labels.vault_unrecoverable_warning}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.mdMid,
  },
  checkText: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
});
