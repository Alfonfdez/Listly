import { StyleSheet } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import type { useItemDraft } from '../hooks/useItemDraft';
import { ADD_ITEM_NOTE_LINES, ADD_ITEM_NOTE_VERTICAL_PADDING } from '../constants/layout';
import { fieldSurface } from './componentStyles';
import { ItemNoteField } from './ItemFields';
import PhotoSection from './PhotoSection';

interface Props {
  canAddDetails: boolean;
  noteExpanded: boolean;
  showNotes: boolean;
  showPhotos: boolean;
  noteAtMax: boolean;
  noteLineHeight: number;
  noteInputHeight: number;
  draft: Pick<
    ReturnType<typeof useItemDraft>,
    | 'note'
    | 'setNote'
    | 'photos'
    | 'handleTakePhoto'
    | 'handlePickFromGallery'
    | 'handleRemovePhoto'
  >;
}

/** Expandable note + compact photo area for the inline add-item composer. */
export default function AddItemDetails({
  canAddDetails,
  noteExpanded,
  showNotes,
  showPhotos,
  noteAtMax,
  noteLineHeight,
  noteInputHeight,
  draft,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  if (!noteExpanded || !canAddDetails) return null;

  return (
    <>
      {showNotes ? (
        <ItemNoteField
          value={draft.note}
          onChangeText={draft.setNote}
          numberOfLines={ADD_ITEM_NOTE_LINES}
          showCounter={false}
          accessibilityHint={noteAtMax ? labels.item_max_length_reached : undefined}
          style={[
            styles.input,
            styles.noteInput,
            fieldSurface(c),
            {
              height: noteInputHeight,
              lineHeight: noteLineHeight,
              paddingVertical: ADD_ITEM_NOTE_VERTICAL_PADDING,
            },
          ]}
        />
      ) : null}
      {showPhotos ? (
        <PhotoSection
          compact
          photos={draft.photos}
          onTakePhoto={draft.handleTakePhoto}
          onPickFromGallery={draft.handlePickFromGallery}
          onRemovePhoto={draft.handleRemovePhoto}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  input: {
    textAlignVertical: 'center',
  },
  // The shared input centers text for the single-line fields; the multiline note
  // must start at its top-left corner instead.
  noteInput: {
    textAlignVertical: 'top',
  },
});
