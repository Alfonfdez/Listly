import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { usePhotoSection } from '../hooks/usePhotoSection';
import { PHOTO_METRICS } from '../constants/layout';
import ConfirmModal from './ConfirmModal';
import PhotoSourceModal from './PhotoSourceModal';
import PhotoSectionAddTile from './PhotoSectionAddTile';
import PhotoSectionTile from './PhotoSectionTile';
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
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const metrics = PHOTO_METRICS[compact ? 'compact' : 'regular'];
  // In the add bar the composer uses `surface`, so the empty tile needs the
  // screen background to stay visible; the edit modal keeps the surface.
  const tileBackground = compact ? c.background : c.surface;
  const {
    sourceModalVisible,
    openSourceModal,
    closeSourceModal,
    handleSourceOption,
    photoToDelete,
    requestPhotoDelete,
    cancelPhotoDelete,
    handleConfirmDelete,
    canAddMore,
  } = usePhotoSection({ photos, onRemovePhoto });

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
          <PhotoSectionTile
            key={`${uri}-${index}`}
            uri={uri}
            size={metrics.size}
            backgroundColor={tileBackground}
            removeBadgeSize={metrics.removeBadgeSize}
            removeIconSize={metrics.removeIconSize}
            badgeOffset={metrics.badgeOffset}
            removeLabel={labels.item_photos_remove}
            onRemove={() => requestPhotoDelete(uri)}
          />
        ))}
        {canAddMore && (
          <PhotoSectionAddTile
            size={metrics.size}
            icon={metrics.addIcon}
            iconSize={metrics.addIconSize}
            backgroundColor={tileBackground}
            borderColor={c.border}
            accessibilityLabel={labels.item_photos_add}
            onPress={openSourceModal}
          />
        )}
      </View>

      <PhotoSourceModal
        visible={sourceModalVisible}
        onClose={closeSourceModal}
        onTakePhoto={() => handleSourceOption(onTakePhoto)}
        onPickFromGallery={() => handleSourceOption(onPickFromGallery)}
      />

      <ConfirmModal
        visible={photoToDelete !== null}
        title={labels.item_photos_remove_confirm}
        message={labels.item_photos_remove_message}
        cancelLabel={labels.common_cancel}
        confirmLabel={labels.item_photos_remove}
        onCancel={cancelPhotoDelete}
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
});
