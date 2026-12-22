import { StyleSheet, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import type { useItemDraft } from '../hooks/useItemDraft';
import { ItemNameField } from './ItemFields';
import { fieldSurface } from './componentStyles';
import AddItemDetailsToggle from './AddItemDetailsToggle';
import AddItemSubmitButton from './AddItemSubmitButton';
import { SPACING } from '../constants/layout';

interface Props {
  draft: Pick<ReturnType<typeof useItemDraft>, 'name' | 'onNameChange' | 'error'>;
  nameAtMax: boolean;
  adding: boolean;
  controlHeight: number;
  canAddDetails: boolean;
  noteExpanded: boolean;
  onToggleNoteExpanded: () => void;
  onSubmit: () => void;
}

/** Inline add-item row: name input, optional note/details toggle and Add button. */
export default function AddItemInputRow({
  draft,
  nameAtMax,
  adding,
  controlHeight,
  canAddDetails,
  noteExpanded,
  onToggleNoteExpanded,
  onSubmit,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  return (
    <View style={styles.inputRow}>
      <View style={styles.nameColumn}>
        <ItemNameField
          value={draft.name}
          onChangeText={draft.onNameChange}
          placeholder={labels.item_add_placeholder}
          accessibilityLabel={labels.item_add_placeholder}
          returnKeyType="done"
          onSubmitEditing={onSubmit}
          showCounter={false}
          accessibilityHint={nameAtMax ? labels.item_max_length_reached : undefined}
          style={[styles.input, fieldSurface(c, draft.error !== null), { height: controlHeight }]}
        />
      </View>
      {canAddDetails ? (
        <AddItemDetailsToggle
          expanded={noteExpanded}
          height={controlHeight}
          onPress={onToggleNoteExpanded}
        />
      ) : null}
      <AddItemSubmitButton
        label={labels.item_add}
        accessibilityLabel={labels.item_add}
        disabled={adding}
        height={controlHeight}
        onPress={onSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  nameColumn: {
    flex: 1,
  },
  input: {
    textAlignVertical: 'center',
  },
});
