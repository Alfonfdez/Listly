import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import { CARD_BORDER_RADIUS, SUBTLE_PRESSED_OPACITY, fieldSurface } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import type { IconName } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

const OPTION_ICON_SIZE = 36;

interface Props {
  visible: boolean;
  onClose: () => void;
  onAddList: () => void;
  onAddCollection: () => void;
}

export default function AddChooserModal({ visible, onClose, onAddList, onAddCollection }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const row = (icon: IconName, label: string, onPress: () => void, accessibilityLabel: string) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.option,
        fieldSurface(c),
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: c.primary }]}>
        <Ionicons name={icon} size={ICON_SIZES.md} color={c.background} />
      </View>
      <Text style={[styles.optionText, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>{label}</Text>
      <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
    </Pressable>
  );

  return (
    <ModalShell visible={visible} onClose={onClose} padding={20}>
      <ModalHeader icon={ICONS.add} title={labels.home_add_choice_title} style={styles.header} />
      <View style={styles.stack}>
        {row(ICONS.collection, labels.home_add_collection, onAddCollection, labels.home_add_collection)}
        {row(ICONS.list, labels.home_add, onAddList, labels.home_add)}
      </View>
      <ModalFooter closeLabel={labels.common_close} onClose={onClose} />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 12,
  },
  stack: {
    gap: 10,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 1,
  },
  iconCircle: {
    width: OPTION_ICON_SIZE,
    height: OPTION_ICON_SIZE,
    borderRadius: OPTION_ICON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
  pressed: {
    opacity: SUBTLE_PRESSED_OPACITY,
  },
});
