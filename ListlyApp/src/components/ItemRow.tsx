import { memo } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useItemRow } from '../hooks/useItemRow';
import { BUTTON_BORDER_RADIUS, ALPHA_SELECTED, ALPHA_SUBTLE, PRESSED_OPACITY, HIT_SLOP } from './componentStyles';
import type { Item } from '../database/types';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { withAlpha } from '../utils/color';
import type { AmountFormatOptions } from '../utils/numeric';
import SortablePressable from './SortablePressable';
import SelectionCheckbox from './SelectionCheckbox';
import NoteViewer from './NoteViewer';
import PhotoViewer from './PhotoViewer';
import ItemRowNumericDetails from './ItemRowNumericDetails';
import ItemRowPreviews from './ItemRowPreviews';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

const ITEM_NAME_LINE_HEIGHT = 20;
const EDIT_BUTTON_SIZE = 30;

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
  const fs = useFontSize();
  const labels = useLabels();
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

  const checkbox = selectMode ? (
    <SelectionCheckbox selected={selected} />
  ) : (
    <Ionicons
      name={isDone ? ICONS.checkmarkCircle : ICONS.ellipseOutline}
      size={ICON_SIZES.xl}
      color={isDone ? c.green : c.border}
      style={styles.checkbox}
    />
  );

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
      {checkbox}
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text
            style={[
              styles.name,
              {
                color: isDone ? c.textSecondary : c.text,
                fontSize: fs(TYPE_SCALE.subtitle),
                lineHeight: fs(ITEM_NAME_LINE_HEIGHT),
              },
            ]}
            numberOfLines={2}
          >
            {item.name}
          </Text>
          {!selectMode ? (
            <SortablePressable
              style={[styles.editButton, { backgroundColor: withAlpha(c.primary, ALPHA_SELECTED) }]}
              onPress={onEdit}
              activeOpacity={PRESSED_OPACITY}
              accessibilityRole="button"
              accessibilityLabel={labels.item_edit_title}
              hitSlop={HIT_SLOP}
            >
              <Ionicons name={ICONS.edit} size={ICON_SIZES.xs} color={c.primary} />
            </SortablePressable>
          ) : null}
        </View>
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
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: BUTTON_BORDER_RADIUS,
    marginBottom: 8,
  },
  checkbox: {
    marginRight: 2,
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
  editButton: {
    width: EDIT_BUTTON_SIZE,
    height: EDIT_BUTTON_SIZE,
    borderRadius: EDIT_BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
