import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { FIELD_BOX, PRESSED_OPACITY } from '../componentStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { SPACING } from '../../constants/layout';

interface Props {
  value: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Value + chevron trigger used by the settings picker rows. */
export default function SettingsPickerTrigger({
  value,
  accessibilityLabel,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      style={[styles.trigger, { borderColor: c.border }]}
      onPress={onPress}
      activeOpacity={PRESSED_OPACITY}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Text style={[styles.value, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
        {value}
      </Text>
      <Ionicons name={ICONS.chevronDown} size={ICON_SIZES.sm} color={c.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...FIELD_BOX,
    gap: SPACING.md,
  },
  value: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
});
