import { ScrollView, StyleSheet, View } from 'react-native';
import type { RefObject } from 'react';
import type { useItemDraft } from '../hooks/useItemDraft';
import { useItemFormFields } from '../hooks/useItemFormFields';
import type { AmountFormatOptions } from '../utils/numeric';
import ItemFormNameField from './ItemFormNameField';
import ItemFormNoteField from './ItemFormNoteField';
import ItemFormNumericFields from './ItemFormNumericFields';
import PhotoSection from './PhotoSection';
import EntityTimestamps from './EntityTimestamps';
import CalculatorModal from './CalculatorModal';
import { SPACING } from '../constants/layout';

// The web focus ring is painted outside the field; the scroller clips
// horizontally, so it needs this much room on each side.
const FOCUS_RING_ROOM = SPACING.xs;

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
        <ItemFormNameField
          draft={draft}
          fieldLineHeight={fieldLineHeight}
          nameInputHeight={nameInputHeight}
        />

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
          <ItemFormNoteField
            draft={draft}
            noteInputHeight={noteInputHeight}
            fieldLineHeight={fieldLineHeight}
            noteBlockY={noteBlockY}
            onFocus={focusNote}
          />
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
    gap: SPACING.sm,
    paddingHorizontal: FOCUS_RING_ROOM,
  },
  photoSection: {
    marginTop: 0,
  },
});
