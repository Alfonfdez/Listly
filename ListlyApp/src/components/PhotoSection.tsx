import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { MAX_ITEM_PICTURES } from '../constants/types';
import { PHOTO_METRICS } from '../constants/layout';
import { isNative } from '../utils/platform';
import ConfirmModal from './ConfirmModal';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { BUTTON_BORDER_RADIUS, CARD_BORDER_RADIUS, MODAL_OPTION_ROW, PRESSED_STYLE } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

interface Props {
  photos: string[];
  onTakePhoto: () => void | Promise<void>;
  onPickFromGallery: () => void | Promise<void>;
  onRemovePhoto: (uri: string) => void | Promise<void>;
  /** Smaller tiles for the inline add bar (the edit modal keeps the regular size). */
  compact?: boolean;
}

export default function PhotoSection({ photos, onTakePhoto, onPickFromGallery, onRemovePhoto, compact = false }: Props) {
  const [sourceModalVisible, setSourceModalVisible] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null);
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const metrics = PHOTO_METRICS[compact ? 'compact' : 'regular'];
  // In the add bar the composer uses `surface`, so the empty tile needs the
  // screen background to stay visible; the edit modal keeps the surface.
  const tileBackground = compact ? c.background : c.surface;

  const handleSourceOption = (action: () => void | Promise<void>) => {
    setSourceModalVisible(false);
    void action();
  };

  const handleConfirmDelete = () => {
    if (photoToDelete) {
      void onRemovePhoto(photoToDelete);
    }
    setPhotoToDelete(null);
  };

  const canAddMore = photos.length < MAX_ITEM_PICTURES;

  return (
    <View style={{ marginBottom: metrics.bottomMargin }}>
      {!compact && (
        <Text
          style={[
            textWeightStyles.semibold,
            { color: c.text, fontSize: fs(metrics.titleFontSize), marginBottom: metrics.titleMarginBottom },
          ]}
        >
          {labels.item_photos_title}
        </Text>
      )}
      <View style={[styles.photoRow, { gap: metrics.rowGap }]}>
        {photos.map((uri, index) => (
          <View key={`${uri}-${index}`} style={styles.photoWrapper}>
            <View
              style={[
                styles.photoButton,
                { width: metrics.size, height: metrics.size, backgroundColor: tileBackground },
              ]}
            >
              <Image source={{ uri }} style={styles.photoThumbnail} />
            </View>
            <Pressable
              style={[
                styles.removeButton,
                {
                  top: metrics.badgeOffset,
                  right: metrics.badgeOffset,
                  width: metrics.removeBadgeSize,
                  height: metrics.removeBadgeSize,
                  borderRadius: metrics.removeBadgeSize / 2,
                  backgroundColor: c.red,
                },
              ]}
              onPress={() => setPhotoToDelete(uri)}
              accessibilityRole="button"
              accessibilityLabel={labels.item_photos_remove}
            >
              <Ionicons name={ICONS.closeFilled} size={metrics.removeIconSize} color={c.background} />
            </Pressable>
          </View>
        ))}
        {canAddMore && (
          <Pressable
            style={({ pressed }) => [
              styles.photoButton,
              styles.addButton,
              { width: metrics.size, height: metrics.size, backgroundColor: tileBackground, borderColor: c.border },
              pressed && PRESSED_STYLE,
            ]}
            onPress={() => setSourceModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={labels.item_photos_add}
          >
            <Ionicons name={metrics.addIcon} size={metrics.addIconSize} color={c.textSecondary} />
          </Pressable>
        )}
      </View>

      <ModalShell
        visible={sourceModalVisible}
        onClose={() => setSourceModalVisible(false)}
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
            onPress={() => handleSourceOption(onTakePhoto)}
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
          onPress={() => handleSourceOption(onPickFromGallery)}
          accessibilityRole="button"
          accessibilityLabel={labels.item_photos_gallery}
        >
          <Ionicons name={ICONS.images} size={ICON_SIZES.xl} color={c.primary} />
          <Text style={[textWeightStyles.medium, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
            {labels.item_photos_gallery}
          </Text>
        </Pressable>
        <ModalFooter closeLabel={labels.common_cancel} onClose={() => setSourceModalVisible(false)} />
      </ModalShell>

      <ConfirmModal
        visible={photoToDelete !== null}
        title={labels.item_photos_remove_confirm}
        message={labels.item_photos_remove_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.item_photos_remove}
        onCancel={() => setPhotoToDelete(null)}
        onConfirm={handleConfirmDelete}
        destructive
      />
    </View>
  );
}

const styles = StyleSheet.create({
  photoRow: {
    flexDirection: 'row',
  },
  photoWrapper: {
    position: 'relative',
  },
  photoButton: {
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  addButton: {
    borderStyle: 'dashed',
  },
  photoThumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: BUTTON_BORDER_RADIUS,
  },
  removeButton: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  sourceHeader: {
    marginBottom: 12,
  },
  modalOption: {
    ...MODAL_OPTION_ROW,
    borderRadius: BUTTON_BORDER_RADIUS,
    marginBottom: 8,
  },
});
