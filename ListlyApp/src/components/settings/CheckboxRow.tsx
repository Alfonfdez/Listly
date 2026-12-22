import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { PRESSED_OPACITY } from '../componentStyles';
import { TYPE_SCALE } from '../../constants/typography';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { textWeightStyles } from '../textStyles';
import { SPACING } from '../../constants/layout';

interface Props {
  checked: boolean;
  onToggle: () => void;
  label: string;
}

export default function CheckboxRow({ checked, onToggle, label }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onToggle}
      activeOpacity={PRESSED_OPACITY}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
    >
      <Ionicons
        name={checked ? ICONS.checkboxFilled : ICONS.squareOutline}
        size={ICON_SIZES.lg}
        color={checked ? c.primary : c.textSecondary}
      />
      <Text style={[textWeightStyles.medium, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.smMid,
    paddingVertical: SPACING.xsMid,
  },
});
