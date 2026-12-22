import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useItemRow } from '../hooks/useItemRow';
import { BUTTON_BORDER_RADIUS, ALPHA_SELECTED, ALPHA_SUBTLE, PRESSED_OPACITY } from './componentStyles';
import type { Item } from '../database/types';
import { withAlpha } from '../utils/color';
import type { AmountFormatOptions } from '../utils/numeric';
import SortablePressable from './SortablePressable';
import NoteViewer from './NoteViewer';
import PhotoViewer from './PhotoViewer';
import ItemRowNumericDetails from './ItemRowNumericDetails';
import ItemRowPreviews from './ItemRowPreviews';
import ItemRowCheckSlot from './ItemRowCheckSlot';
import ItemRowTitle from './ItemRowTitle';
import { SPACING } from '../constants/layout';

interface Props {
  item: Item;
  selectMode: boolean;
  selected: boolean;
  numeric?: boolean;
  /** Resolved per-list display format; falls back to the global config. */
  amountFormat?: Required<AmountFormatOptions>;
  onToggle: () => void;
  onEdit: () => void;
}

function ItemRowInner({ item, selectMode, selected, numeric = false, amountFormat, onToggle, onEdit }: Props) {
  const { activeColors: c } = useConfig();
  const {
    isDone,
    photos,
    showNote,
    showPhotos,
    wideNumeric,
    format,
    viewerIndex,
    setViewerIndex,
    noteViewerVisible,
    setNoteViewerVisible,
  } = useItemRow({ item, numeric, amountFormat });

  return (
    <SortablePressable
      style={[
        styles.row,
        { backgroundColor: isDone && !selectMode ? withAlpha(c.green, ALPHA_SUBTLE) : c.surface },
        selectMode && selected && { backgroundColor: withAlpha(c.primary, ALPHA_SELECTED) },
      ]}
      onPress={onToggle}
      activeOpacity={PRESSED_OPACITY}
      accessibilityRole="checkbox"
      accessibilityState={selectMode ? { checked: selected } : { checked: isDone }}
      accessibilityLabel={item.name}
    >
      <ItemRowCheckSlot selectMode={selectMode} selected={selected} isDone={isDone} />
      <View style={styles.content}>
        <ItemRowTitle
          name={item.name}
          isDone={isDone}
          selectMode={selectMode}
          onEdit={onEdit}
        />
        {numeric && !selectMode ? (
          <ItemRowNumericDetails
            item={item}
            format={format}
            wideNumeric={wideNumeric}
            isDone={isDone}
          />
        ) : null}
        <ItemRowPreviews
          note={item.note}
          photos={photos}
          showNote={showNote}
          showPhotos={showPhotos}
          selectMode={selectMode}
          onOpenNote={() => setNoteViewerVisible(true)}
          onOpenPhoto={setViewerIndex}
        />
      </View>
      <PhotoViewer
        photos={photos}
        visible={viewerIndex !== null}
        selectedIndex={viewerIndex ?? 0}
        onClose={() => setViewerIndex(null)}
      />
      <NoteViewer
        note={item.note ?? ''}
        visible={noteViewerVisible}
        onClose={() => setNoteViewerVisible(false)}
      />
    </SortablePressable>
  );
}

export default memo(ItemRowInner);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.smMid,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: BUTTON_BORDER_RADIUS,
    marginBottom: SPACING.sm,
  },
  content: {
    flex: 1,
  },
});
