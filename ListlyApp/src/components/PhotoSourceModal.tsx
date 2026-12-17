import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { isNative } from '../utils/platform';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { BUTTON_BORDER_RADIUS, MODAL_OPTION_ROW, PRESSED_STYLE } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

interface Props {
  visible: boolean;
  onClose: () => void;
  onTakePhoto: () => void;
  onPickFromGallery: () => void;
}

/** Source picker dialog for adding a photo (camera or gallery). */
export default function PhotoSourceModal({
  visible,
  onClose,
  onTakePhoto,
  onPickFromGallery,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <ModalShell
      visible={visible}
      onClose={onClose}
      backgroundColor={c.background}
    >
      <ModalHeader
        icon={ICONS.image}
        title={labels.item_photos_add}
        style={styles.sourceHeader}
      />
      {isNative && (
        <Pressable
          style={({ pressed }) => [styles.modalOption, { backgroundColor: c.surface }, pressed && PRESSED_STYLE]}
          onPress={onTakePhoto}
          accessibilityRole="button"
          accessibilityLabel={labels.item_photos_take}
        >
          <Ionicons name={ICONS.camera} size={ICON_SIZES.xl} color={c.primary} />
          <Text style={[textWeightStyles.medium, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
            {labels.item_photos_take}
          </Text>
        </Pressable>
      )}
      <Pressable
        style={({ pressed }) => [styles.modalOption, { backgroundColor: c.surface }, pressed && PRESSED_STYLE]}
        onPress={onPickFromGallery}
        accessibilityRole="button"
        accessibilityLabel={labels.item_photos_gallery}
      >
        <Ionicons name={ICONS.images} size={ICON_SIZES.xl} color={c.primary} />
        <Text style={[textWeightStyles.medium, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
          {labels.item_photos_gallery}
        </Text>
      </Pressable>
      <ModalFooter closeLabel={labels.common_cancel} onClose={onClose} />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  sourceHeader: {
    marginBottom: 12,
  },
  modalOption: {
    ...MODAL_OPTION_ROW,
    borderRadius: BUTTON_BORDER_RADIUS,
    marginBottom: 8,
  },
});
