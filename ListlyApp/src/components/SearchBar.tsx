import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { BUTTON_BORDER_RADIUS } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { SPACING } from '../constants/layout';

interface Props {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  onClose: () => void;
  autoFocus?: boolean;
}

export default function SearchBar({ placeholder, value, onChangeText, onClose, autoFocus = false }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <View style={[styles.container, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Ionicons name={ICONS.search} size={ICON_SIZES.md} color={c.textSecondary} style={styles.icon} />
      <TextInput
        style={[styles.input, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        value={value}
        onChangeText={onChangeText}
        autoFocus={autoFocus}
      />
      <TouchableOpacity onPress={onClose} style={styles.closeButton} accessibilityRole="button" accessibilityLabel={labels.common_close}>
        <Ionicons name={ICONS.closeCircle} size={ICON_SIZES.md} color={c.textSecondary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  icon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    paddingVertical: SPACING.smMid,
  },
  closeButton: {
    marginLeft: SPACING.sm,
  },
});
