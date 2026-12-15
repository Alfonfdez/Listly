import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { FIELD_BOX, PRESSED_OPACITY } from '../componentStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { textWeightStyles } from '../textStyles';

interface Props {
  label: string;
  value: string;
  onPress: () => void;
}

export default function SettingsPickerRow({ label, value, onPress }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.wrapper}>
      <Text style={[textWeightStyles.semibold, { color: c.text, fontSize: fs(TYPE_SCALE.body) }]}>{label}</Text>
      <TouchableOpacity
        style={[styles.trigger, { borderColor: c.border }]}
        onPress={onPress}
        activeOpacity={PRESSED_OPACITY}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Text style={[styles.value, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>{value}</Text>
        <Ionicons name={ICONS.chevronDown} size={ICON_SIZES.sm} color={c.textSecondary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...FIELD_BOX,
    gap: 12,
  },
  value: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
});
