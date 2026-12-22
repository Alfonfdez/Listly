import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { contrastInk } from '../../utils/color';
import type { PhotoEntry } from '../../utils/photoLibrary';
import { PHOTO_LIBRARY_METRICS } from '../../constants/layout';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { TYPE_SCALE } from '../../constants/typography';
import SelectionChip from '../SelectionChip';
import { textWeightStyles } from '../textStyles';

interface Props {
  testID: string;
  photo: PhotoEntry;
  selected: boolean;
  selectMode: boolean;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Pressable photo tile with its missing state, shared-count badge and selection chip. */
export default function PhotoCellThumbnail({
  testID,
  photo,
  selected,
  selectMode,
  accessibilityLabel,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={photo.missing}
      style={[
        styles.photoTile,
        {
          borderColor: photo.missing ? c.warning : selected ? c.primary : c.border,
          borderWidth: !photo.missing && selected
            ? PHOTO_LIBRARY_METRICS.selectedBorderWidth
            : PHOTO_LIBRARY_METRICS.borderWidth,
          backgroundColor: c.surface,
        },
      ]}
      accessibilityRole={selectMode && !photo.missing ? 'checkbox' : 'imagebutton'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selectMode && !photo.missing ? { checked: selected } : undefined}
    >
      {photo.missing ? (
        <Ionicons name={ICONS.alertCircle} size={ICON_SIZES.lg} color={c.warning} />
      ) : (
        <Image source={{ uri: photo.uri }} style={styles.photoImage} />
      )}
      {photo.sharedWith > 1 ? (
        <View style={[styles.sharedBadge, { backgroundColor: c.primary }]}>
          <Text style={[textWeightStyles.bold, { color: contrastInk(c.primary), fontSize: fs(TYPE_SCALE.micro) }]}>
            {photo.sharedWith}
          </Text>
        </View>
      ) : null}
      {selectMode && !photo.missing ? (
        <SelectionChip
          selected={selected}
          size={PHOTO_LIBRARY_METRICS.selectionChipSize}
          glyphSize={ICON_SIZES.xxs}
          style={styles.selectionChip}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photoTile: {
    width: PHOTO_LIBRARY_METRICS.tileSize,
    height: PHOTO_LIBRARY_METRICS.tileSize,
    borderRadius: PHOTO_LIBRARY_METRICS.tileRadius,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  selectionChip: {
    position: 'absolute',
    top: PHOTO_LIBRARY_METRICS.badgeOffset,
    left: PHOTO_LIBRARY_METRICS.badgeOffset,
  },
  sharedBadge: {
    position: 'absolute',
    right: PHOTO_LIBRARY_METRICS.badgeOffset,
    bottom: PHOTO_LIBRARY_METRICS.badgeOffset,
    minWidth: PHOTO_LIBRARY_METRICS.badgeSize,
    height: PHOTO_LIBRARY_METRICS.badgeSize,
    borderRadius: PHOTO_LIBRARY_METRICS.badgeSize / 2,
    paddingHorizontal: PHOTO_LIBRARY_METRICS.badgePadding,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
});
