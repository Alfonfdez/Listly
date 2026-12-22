import { StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { isNative } from '../utils/platform';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import PhotoSourceOption from './PhotoSourceOption';
import { ICONS } from '../constants/icons';
import { SPACING } from '../constants/layout';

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
        <PhotoSourceOption
          icon={ICONS.camera}
          label={labels.item_photos_take}
          onPress={onTakePhoto}
        />
      )}
      <PhotoSourceOption
        icon={ICONS.images}
        label={labels.item_photos_gallery}
        onPress={onPickFromGallery}
      />
      <ModalFooter closeLabel={labels.common_cancel} onClose={onClose} />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  sourceHeader: {
    marginBottom: SPACING.md,
  },
});
