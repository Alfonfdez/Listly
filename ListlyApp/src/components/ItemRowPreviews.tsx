import { Image, StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { MAX_ITEM_PICTURES } from '../constants/types';
import { HIT_SLOP, HIT_SLOP_SMALL, PRESSED_OPACITY } from './componentStyles';
import SortablePressable from './SortablePressable';
import { TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

const NOTE_PREVIEW_LINES = 3;

interface Props {
  note: string | null;
  photos: string[];
  showNote: boolean;
  showPhotos: boolean;
  selectMode: boolean;
  onOpenNote: () => void;
  onOpenPhoto: (index: number) => void;
}

/** Note preview and photo thumbnail strips for an item row. */
export default function ItemRowPreviews({
  note,
  photos,
  showNote,
  showPhotos,
  selectMode,
  onOpenNote,
  onOpenPhoto,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <>
      {showNote && !selectMode ? (
        <SortablePressable
          onPress={onOpenNote}
          activeOpacity={PRESSED_OPACITY}
          accessibilityRole="button"
          accessibilityLabel={labels.item_note_preview}
          hitSlop={HIT_SLOP_SMALL}
        >
          <Text
            style={[styles.notePreview, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.label), lineHeight: fs(TYPE_SCALE.heading) }]}
            numberOfLines={NOTE_PREVIEW_LINES}
            ellipsizeMode="tail"
          >
            {note}
          </Text>
        </SortablePressable>
      ) : null}
      {showPhotos && !selectMode ? (
        <View style={styles.thumbRow}>
          {photos.slice(0, MAX_ITEM_PICTURES).map((uri, index) => (
            <SortablePressable
              key={`${uri}-${index}`}
              style={styles.thumb}
              onPress={() => onOpenPhoto(index)}
              activeOpacity={PRESSED_OPACITY}
              accessibilityRole="imagebutton"
              accessibilityLabel={labels.item_photos_title}
              hitSlop={HIT_SLOP}
            >
              <Image source={{ uri }} style={styles.thumbImage} />
            </SortablePressable>
          ))}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  notePreview: {
    marginTop: SPACING.xs,
  },
  thumbRow: {
    flexDirection: 'row',
    gap: SPACING.xsMid,
    marginTop: SPACING.sm,
  },
  thumb: {
    width: 36,
    height: 36,
    borderRadius: 6,
    overflow: 'hidden',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
});
