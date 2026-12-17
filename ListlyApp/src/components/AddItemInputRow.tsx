import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import type { useItemDraft } from '../hooks/useItemDraft';
import { ItemNameField } from './ItemFields';
import { BUTTON_BORDER_RADIUS, DISABLED_STYLE, PRESSED_STYLE, fieldSurface } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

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
  const fs = useFontSize();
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
        <TouchableOpacity
          onPress={onToggleNoteExpanded}
          style={[styles.noteToggle, fieldSurface(c), { height: controlHeight }]}
          accessibilityRole="button"
          accessibilityLabel={labels.item_add_note_toggle}
        >
          <Ionicons
            name={ICONS.chevronDown}
            size={ICON_SIZES.sm}
            color={c.textSecondary}
            style={noteExpanded ? styles.chevronOpen : undefined}
          />
        </TouchableOpacity>
      ) : null}
      <Pressable
        style={({ pressed }) => [
          styles.addButton,
          { backgroundColor: c.primary, height: controlHeight },
          pressed && PRESSED_STYLE,
          adding && DISABLED_STYLE,
        ]}
        onPress={onSubmit}
        disabled={adding}
        accessibilityRole="button"
        accessibilityLabel={labels.item_add}
        accessibilityState={{ disabled: adding }}
      >
        <Ionicons name={ICONS.plus} size={ICON_SIZES.md} color={c.background} />
        <Text style={[textWeightStyles.semibold, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>{labels.item_add}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  nameColumn: {
    flex: 1,
  },
  input: {
    textAlignVertical: 'center',
  },
  noteToggle: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 10,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  addButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 14,
  },
});
