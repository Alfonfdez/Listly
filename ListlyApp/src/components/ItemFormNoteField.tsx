import { StyleSheet, View } from 'react-native';
import type { RefObject } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import type { useItemDraft } from '../hooks/useItemDraft';
import { SPACING, EDIT_ITEM_NOTE_LINES } from '../constants/layout';
import { MAX_ITEM_NOTE_LENGTH } from '../constants/types';
import { fieldSurface } from './componentStyles';
import { ItemNoteField } from './ItemFields';
import FormField from './FormField';
import CharCounter from './CharCounter';

interface Props {
  draft: Pick<ReturnType<typeof useItemDraft>, 'note' | 'setNote'>;
  noteInputHeight: number;
  fieldLineHeight: number;
  noteBlockY: RefObject<number>;
  onFocus: () => void;
}

/** Edit-item modal note field with counter, layout tracking and sizing. */
export default function ItemFormNoteField({
  draft,
  noteInputHeight,
  fieldLineHeight,
  noteBlockY,
  onFocus,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <View onLayout={event => { noteBlockY.current = event.nativeEvent.layout.y; }}>
      <FormField
        label={labels.item_note_label}
        right={<CharCounter current={draft.note.length} max={MAX_ITEM_NOTE_LENGTH} />}
      >
        <ItemNoteField
          value={draft.note}
          onChangeText={draft.setNote}
          onFocus={onFocus}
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
  );
}

const styles = StyleSheet.create({
  input: {
    paddingVertical: SPACING.smMid,
  },
});
