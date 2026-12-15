import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { itemRepo } from '../database';
import type { Item } from '../database/types';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useItemDraft } from '../hooks/useItemDraft';
import { useItemDisplayFlags } from '../hooks/useItemDisplayFlags';
import { useNumericLayout } from '../hooks/useNumericLayout';
import { useAmountFormat } from '../hooks/useAmountFormat';
import { useLimitAnnouncement } from '../hooks/useLimitAnnouncement';
import { ADD_ITEM_NOTE_LINES, ADD_ITEM_NOTE_VERTICAL_PADDING, FIELD_HEIGHT, ITEM_FIELD_LINE_HEIGHT } from '../constants/layout';
import { MAX_ITEM_NAME_LENGTH, MAX_ITEM_NOTE_LENGTH } from '../constants/types';
import { serializeItemPhotos } from '../utils/itemPhotos';
import type { AmountFormatOptions } from '../utils/numeric';
import { useItemCalculator } from '../hooks/useItemCalculator';
import { ItemAmountField, ItemLineTotal, ItemNameField, ItemNoteField, ItemQuantityField } from './ItemFields';
import ItemPhotosField from './ItemPhotosField';
import CalculatorModal from './CalculatorModal';
import FieldError from './FieldError';
import { BUTTON_BORDER_RADIUS, DISABLED_OPACITY, PRESSED_OPACITY, fieldSurface } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import CalculatorTrigger from './CalculatorTrigger';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { scaledControlHeight } from '../utils/formatters';

interface Props {
  listId: number;
  existingNames: ReadonlySet<string>;
  numeric?: boolean;
  photosAllowed?: boolean;
  /** Resolved per-list display format; falls back to the global config. */
  amountFormat?: Required<AmountFormatOptions>;
  onAdded: (item: Item | null) => void | Promise<void>;
  onSubmitOverride?: (data: {
    name: string;
    note: string | null;
    pictures: string | null;
    amount_minor: number | null;
    quantity: number;
  }) => Promise<Item | null>;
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
  const { fontScale } = useWindowDimensions();
  const labels = useLabels();
  const flags = useItemDisplayFlags(numeric);
  const controlHeight = scaledControlHeight(fs(TYPE_SCALE.control), fontScale, FIELD_HEIGHT);
  const stacked = useNumericLayout() !== 'inline';
  const showPhotos = flags.showPhotos && photosAllowed;
  const globalFormat = useAmountFormat();
  const format = amountFormat ?? globalFormat;

  const draft = useItemDraft({ existingNames, numeric, amountFormat: format.amountFormat });
  const calculator = useItemCalculator({
    amountMinor: draft.amountMinor,
    amountFormat: format.amountFormat,
    onAmountChange: draft.onAmountChange,
  });
  const [noteExpanded, setNoteExpanded] = useState(false);
  const [adding, setAdding] = useState(false);
  // The ref blocks a second press landing in the same tick, before the state
  // update that disables the button has rendered.
  const addingRef = useRef(false);
  const canAddDetails = flags.showNotes || showPhotos;
  const noteLineHeight = fs(ITEM_FIELD_LINE_HEIGHT);
  const noteInputHeight = noteLineHeight * ADD_ITEM_NOTE_LINES + ADD_ITEM_NOTE_VERTICAL_PADDING * 2;
  // `maxLength` truncates input, so reaching the cap is the only "over" state.
  // The counters are hidden here to save height; instead the screen reader gets
  // a hint and a one-time announcement, with no visible error styling (the value
  // is valid and the item can still be added).
  const nameAtMax = draft.name.length >= MAX_ITEM_NAME_LENGTH;
  const noteAtMax = draft.note.length >= MAX_ITEM_NOTE_LENGTH;
  useLimitAnnouncement(nameAtMax, labels.item_max_length_reached);
  useLimitAnnouncement(noteAtMax, labels.item_max_length_reached);

  useEffect(() => {
    if (!canAddDetails) setNoteExpanded(false);
  }, [canAddDetails]);

  const submit = async () => {
    // The draft is only cleared after the insert resolves, so a second tap (or
    // Enter) while it runs would add the same item twice.
    if (addingRef.current) return;
    if (draft.validate()) return;
    const payload = draft.buildPayload();
    addingRef.current = true;
    setAdding(true);
    try {
      try {
        const data = {
          name: payload.name,
          note: payload.note,
          pictures: photosAllowed ? serializeItemPhotos(payload.photos) : null,
          amount_minor: payload.amountMinor,
          quantity: payload.quantity,
        };
        const created = onSubmitOverride
          ? await onSubmitOverride(data)
          : await itemRepo.create({ list_id: listId, checked: 0, ...data });
        await draft.finalizePhotos();
        draft.reset();
        setNoteExpanded(false);
        // Only a written row can be scrolled to; a failed insert keeps the
        // draft and must not move the list.
        await onAdded(created);
      } catch (err) {
        logError(ERROR_SCOPE.addItem, err);
      }
    } finally {
      addingRef.current = false;
      setAdding(false);
    }
  };

  const calculatorButton = <CalculatorTrigger onPress={calculator.open} />;
  const amountField = (
    <ItemAmountField
      value={draft.amountDisplay}
      onChangeText={draft.onAmountChange}
      onFocus={draft.onAmountFocus}
      onBlur={draft.onAmountBlur}
      style={[styles.input, styles.amountInput, fieldSurface(c), { height: controlHeight }]}
    />
  );
  const quantityField = <ItemQuantityField value={draft.quantity} onChange={draft.setQuantity} />;
  const lineTotal = (
    <ItemLineTotal
      amountMinor={draft.amountMinor}
      quantity={draft.quantity}
      fontSize={fs(TYPE_SCALE.control)}
      currency={format.currency}
      amountFormat={format.amountFormat}
      style={[styles.lineTotal, stacked && styles.stackedLineTotal]}
    />
  );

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
            onPress={() => setNoteExpanded(prev => !prev)}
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
            pressed && styles.pressed,
            adding && styles.disabled,
          ]}
          onPress={() => void submit()}
          disabled={adding}
          accessibilityRole="button"
          accessibilityLabel={labels.item_add}
          accessibilityState={{ disabled: adding }}
        >
          <Ionicons name={ICONS.plus} size={ICON_SIZES.md} color={c.background} />
          <Text style={[styles.addButtonText, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>{labels.item_add}</Text>
        </Pressable>
      </View>
      {numeric ? (
        stacked ? (
          <View style={styles.numericStack}>
            <View style={styles.numericRow}>
              {amountField}
              {calculatorButton}
            </View>
            <View style={[styles.numericRow, styles.numericWrapRow]}>
              {quantityField}
              <View style={styles.numericSpacer} />
              {lineTotal}
            </View>
          </View>
        ) : (
          <View style={[styles.numericRow, styles.numericRowTop]}>
            {amountField}
            {calculatorButton}
            {quantityField}
            {lineTotal}
          </View>
        )
      ) : null}
      {noteExpanded && canAddDetails ? (
        <>
          {flags.showNotes ? (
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
            <ItemPhotosField
              compact
              photos={draft.photos}
              onTakePhoto={draft.handleTakePhoto}
              onPickFromGallery={draft.handlePickFromGallery}
              onRemovePhoto={draft.handleRemovePhoto}
            />
          ) : null}
        </>
      ) : null}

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
  // The shared input centers text for the single-line fields; the multiline note
  // must start at its top-left corner instead.
  noteInput: {
    textAlignVertical: 'top',
  },
  numericRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  numericWrapRow: {
    flexWrap: 'wrap',
    rowGap: 8,
  },
  numericRowTop: {
    marginTop: 4,
  },
  numericStack: {
    gap: 8,
    marginTop: 4,
  },
  numericSpacer: {
    flex: 1,
  },
  amountInput: {
    flex: 1,
    // Web inputs keep their intrinsic width unless they are allowed to shrink.
    minWidth: 0,
  },
  lineTotal: {
    fontWeight: FONT_WEIGHT.bold,
    maxWidth: '100%',
  },
  stackedLineTotal: {
    marginLeft: 'auto',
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
  addButtonText: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  errorText: {
    paddingHorizontal: 4,
  },
  pressed: {
    opacity: PRESSED_OPACITY,
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
});
