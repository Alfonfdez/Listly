import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Item } from '../database/types';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useAddItemBarLayout } from '../hooks/useAddItemBarLayout';
import type { AddItemSubmitOverride } from '../hooks/useAddItemSubmit';
import type { AmountFormatOptions } from '../utils/numeric';
import { useAddItemComposer } from '../hooks/useAddItemComposer';
import { ItemNameField } from './ItemFields';
import AddItemDetails from './AddItemDetails';
import AddItemNumericFields from './AddItemNumericFields';
import CalculatorModal from './CalculatorModal';
import FieldError from './FieldError';
import { BUTTON_BORDER_RADIUS, DISABLED_STYLE, PRESSED_STYLE, fieldSurface } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

interface Props {
  listId: number;
  existingNames: ReadonlySet<string>;
  numeric?: boolean;
  photosAllowed?: boolean;
  /** Resolved per-list display format; falls back to the global config. */
  amountFormat?: Required<AmountFormatOptions>;
  onAdded: (item: Item | null) => void | Promise<void>;
  onSubmitOverride?: AddItemSubmitOverride;
}

export default function AddItemBar({
  listId,
  existingNames,
  numeric = false,
  photosAllowed = true,
  amountFormat,
  onAdded,
  onSubmitOverride,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();
  const { stacked, controlHeight, noteLineHeight, noteInputHeight } = useAddItemBarLayout();

  const {
    draft,
    calculator,
    adding,
    submit,
    flags,
    format,
    showPhotos,
    noteExpanded,
    toggleNoteExpanded,
    canAddDetails,
    nameAtMax,
    noteAtMax,
  } = useAddItemComposer({
    listId,
    existingNames,
    numeric,
    photosAllowed,
    amountFormat,
    onAdded,
    onSubmitOverride,
  });

  return (
    <View testID="add-item-bar" style={[styles.addRow, { backgroundColor: c.surface, borderTopColor: c.border }]}>
      {draft.error ? (
        <FieldError message={labels[draft.error]} style={styles.errorText} />
      ) : null}
      <View style={styles.inputRow}>
        <View style={styles.nameColumn}>
          <ItemNameField
            value={draft.name}
            onChangeText={draft.onNameChange}
            placeholder={labels.item_add_placeholder}
            accessibilityLabel={labels.item_add_placeholder}
            returnKeyType="done"
            onSubmitEditing={() => void submit()}
            showCounter={false}
            accessibilityHint={nameAtMax ? labels.item_max_length_reached : undefined}
            style={[styles.input, fieldSurface(c, draft.error !== null), { height: controlHeight }]}
          />
        </View>
        {canAddDetails ? (
          <TouchableOpacity
            onPress={toggleNoteExpanded}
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
          onPress={() => void submit()}
          disabled={adding}
          accessibilityRole="button"
          accessibilityLabel={labels.item_add}
          accessibilityState={{ disabled: adding }}
        >
          <Ionicons name={ICONS.plus} size={ICON_SIZES.md} color={c.background} />
          <Text style={[textWeightStyles.semibold, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>{labels.item_add}</Text>
        </Pressable>
      </View>
      <AddItemNumericFields
        numeric={numeric}
        stacked={stacked}
        controlHeight={controlHeight}
        format={format}
        onOpenCalculator={calculator.open}
        draft={draft}
      />
      <AddItemDetails
        canAddDetails={canAddDetails}
        noteExpanded={noteExpanded}
        showNotes={flags.showNotes}
        showPhotos={showPhotos}
        noteAtMax={noteAtMax}
        noteLineHeight={noteLineHeight}
        noteInputHeight={noteInputHeight}
        draft={draft}
      />

      <CalculatorModal {...calculator.modalProps} />
    </View>
  );
}

const styles = StyleSheet.create({
  addRow: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 8,
    gap: 4,
  },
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
  errorText: {
    paddingHorizontal: 4,
  },
});
