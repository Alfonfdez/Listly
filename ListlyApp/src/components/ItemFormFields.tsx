import { ScrollView, StyleSheet, View } from 'react-native';
import type { RefObject } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import type { useItemDraft } from '../hooks/useItemDraft';
import { useItemFormFields } from '../hooks/useItemFormFields';
import { fieldSurface } from './componentStyles';
import { EDIT_ITEM_NOTE_LINES } from '../constants/layout';
import { MAX_ITEM_NAME_LENGTH, MAX_ITEM_NOTE_LENGTH } from '../constants/types';
import type { AmountFormatOptions } from '../utils/numeric';
import { ItemNameField, ItemNoteField } from './ItemFields';
import ItemFormNumericFields from './ItemFormNumericFields';
import PhotoSection from './PhotoSection';
import EntityTimestamps from './EntityTimestamps';
import CalculatorModal from './CalculatorModal';
import FormField from './FormField';
import CharCounter from './CharCounter';

// The web focus ring is painted outside the field; the scroller clips
// horizontally, so it needs this much room on each side.
const FOCUS_RING_ROOM = 4;

interface Props {
  draft: ReturnType<typeof useItemDraft>;
  numeric: boolean;
  showNotes: boolean;
  showPhotos: boolean;
  format: Required<AmountFormatOptions>;
  fieldsRef: RefObject<ScrollView | null>;
  noteBlockY: RefObject<number>;
  createdAt?: string;
  updatedAt?: string | null;
}

/**
 * The scrollable field area of the item modal. The modal owns the draft and
 * submit lifecycle; this only lays the fields out and keeps the focused note
 * visible once the keyboard settles.
 */
export default function ItemFormFields({
  draft,
  numeric,
  showNotes,
  showPhotos,
  format,
  fieldsRef,
  noteBlockY,
  createdAt,
  updatedAt,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  const {
    calculator,
    stacked,
    wideTotal,
    totalCurrency,
    totalLabel,
    fieldLineHeight,
    nameInputHeight,
    noteInputHeight,
    focusNote,
  } = useItemFormFields({ draft, format, fieldsRef, noteBlockY });

  return (
    <>
      <ScrollView
        ref={fieldsRef}
        style={styles.fields}
        contentContainerStyle={styles.fieldsContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <FormField
          label={labels.item_name_label}
          right={<CharCounter current={draft.name.length} max={MAX_ITEM_NAME_LENGTH} />}
          error={draft.error ? labels[draft.error] : null}
        >
          <ItemNameField
            value={draft.name}
            onChangeText={draft.onNameChange}
            placeholder={labels.item_name_label}
            accessibilityLabel={labels.item_name_label}
            multiline
            showCounter={false}
            style={[
              styles.input,
              fieldSurface(c, draft.error !== null),
              { height: nameInputHeight, lineHeight: fieldLineHeight },
            ]}
          />
        </FormField>

        <ItemFormNumericFields
          numeric={numeric}
          stacked={stacked}
          wideTotal={wideTotal}
          totalLabel={totalLabel}
          totalCurrency={totalCurrency}
          format={format}
          onOpenCalculator={calculator.open}
          draft={draft}
        />

        {showNotes ? (
          <View onLayout={event => { noteBlockY.current = event.nativeEvent.layout.y; }}>
            <FormField
              label={labels.item_note_label}
              right={<CharCounter current={draft.note.length} max={MAX_ITEM_NOTE_LENGTH} />}
            >
              <ItemNoteField
                value={draft.note}
                onChangeText={draft.setNote}
                onFocus={focusNote}
                numberOfLines={EDIT_ITEM_NOTE_LINES}
                showCounter={false}
                style={[
                  styles.input,
                  fieldSurface(c),
                  { height: noteInputHeight, lineHeight: fieldLineHeight },
                ]}
              />
            </FormField>
          </View>
        ) : null}

        {showPhotos ? (
          <View style={styles.photoSection}>
            <PhotoSection
              photos={draft.photos}
              onTakePhoto={draft.handleTakePhoto}
              onPickFromGallery={draft.handlePickFromGallery}
              onRemovePhoto={draft.handleRemovePhoto}
            />
          </View>
        ) : null}

        {createdAt ? <EntityTimestamps createdAt={createdAt} updatedAt={updatedAt} compact /> : null}
      </ScrollView>

      <CalculatorModal {...calculator.modalProps} />
    </>
  );
}

const styles = StyleSheet.create({
  // The field area scrolls (and shrinks) so the enlarged name/note stay
  // reachable on small screens and with the keyboard open; the action buttons
  // below stay fixed. The negative margin + matching content padding keep the
  // fields where they are while leaving the web focus ring (drawn outside the
  // field) room inside the scroller, which clips horizontally.
  fields: {
    flexShrink: 1,
    marginHorizontal: -FOCUS_RING_ROOM,
  },
  fieldsContent: {
    gap: 8,
    paddingHorizontal: FOCUS_RING_ROOM,
  },
  input: {
    paddingVertical: 10,
  },
  photoSection: {
    marginTop: 0,
  },
});
