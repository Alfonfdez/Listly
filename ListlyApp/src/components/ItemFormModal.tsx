import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useItemDisplayFlags } from '../hooks/useItemDisplayFlags';
import {
  BUTTON_BORDER_RADIUS,
  PRESSED_OPACITY,
  DISABLED_OPACITY,
  fieldSurface,
} from './componentStyles';
import {
  FIELD_HEIGHT,
  ITEM_FIELD_LINE_HEIGHT,
  ITEM_FIELD_VERTICAL_PADDING,
  EDIT_ITEM_NAME_LINES,
  EDIT_ITEM_NOTE_LINES,
  LINE_TOTAL_SLOT_WIDTH,
} from '../constants/layout';
import {
  MAX_ITEM_NAME_LENGTH,
  MAX_ITEM_NOTE_LENGTH,
} from '../constants/types';
import { useItemDraft, type ItemDraftSeed } from '../hooks/useItemDraft';
import { useAmountFormat } from '../hooks/useAmountFormat';
import { currencySuffixWidth, getCurrencySymbol, usesCurrencyCode } from '../constants/currencies';
import type { AmountFormatOptions } from '../utils/numeric';
import { ItemAmountField, ItemLineTotal, ItemNameField, ItemNoteField, ItemQuantityField } from './ItemFields';
import ItemPhotosField from './ItemPhotosField';
import ModalShell from './ModalShell';
import FormField from './FormField';
import CharCounter from './CharCounter';

interface Props {
  visible: boolean;
  title: string;
  initialName: string;
  initialNote: string;
  initialPhotos: string[];
  existingNames: ReadonlySet<string>;
  allowDelete: boolean;
  numeric?: boolean;
  photosAllowed?: boolean;
  /** Resolved per-list display format; falls back to the global config. */
  amountFormat?: Required<AmountFormatOptions>;
  initialAmountMinor?: number | null;
  initialQuantity?: number;
  onCancel: () => void;
  onSave: (
    name: string,
    note: string | null,
    photos: string[],
    amountMinor: number | null,
    quantity: number,
  ) => Promise<void>;
  onDelete: () => void;
}

// Wait for the keyboard animation before scrolling the focused field into view.
const KEYBOARD_SETTLE_MS = 300;

export default function ItemFormModal({
  visible,
  title,
  initialName,
  initialNote,
  initialPhotos,
  existingNames,
  allowDelete,
  numeric = false,
  photosAllowed = true,
  amountFormat,
  initialAmountMinor = null,
  initialQuantity = 0,
  onCancel,
  onSave,
  onDelete,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const { fontScale } = useWindowDimensions();
  const labels = useLabels();
  const flags = useItemDisplayFlags(numeric);
  const showPhotos = flags.editShowPhotos && photosAllowed;
  const globalFormat = useAmountFormat();
  const format = amountFormat ?? globalFormat;
  // The modal scrolls its fields; focusing the note lifts it into view once the
  // keyboard has finished resizing the layout.
  const fieldsRef = useRef<ScrollView>(null);
  const noteBlockY = useRef(0);
  const focusNote = () => {
    const y = Math.max(0, noteBlockY.current - 8);
    setTimeout(() => fieldsRef.current?.scrollTo({ y, animated: true }), KEYBOARD_SETTLE_MS);
  };
  // The modal row has room for 1-2 character symbols inline; a 3-letter code
  // moves to the Total label so the Amount input keeps a usable width.
  const totalHasCode = usesCurrencyCode(format.currency);
  const totalCurrency = totalHasCode ? 'none' : format.currency;
  const totalLabel = totalHasCode
    ? `${labels.item_line_total_label} (${getCurrencySymbol(format.currency)})`
    : labels.item_line_total_label;
  // Fixed 3-line name / 7-line note heights so longer text scrolls inside the
  // field instead of growing the modal.
  const fieldLineHeight = fs(ITEM_FIELD_LINE_HEIGHT);
  const nameInputHeight =
    fieldLineHeight * EDIT_ITEM_NAME_LINES + ITEM_FIELD_VERTICAL_PADDING;
  const noteInputHeight =
    fieldLineHeight * EDIT_ITEM_NOTE_LINES + ITEM_FIELD_VERTICAL_PADDING;

  const draft = useItemDraft({
    existingNames,
    numeric,
    validateOnChange: true,
    amountFormat: format.amountFormat,
  });
  const { applySeed, finalizePhotos, discardPhotos } = draft;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  const initialRef = useRef<ItemDraftSeed>({
    name: initialName,
    note: initialNote,
    photos: initialPhotos,
    amountMinor: initialAmountMinor,
    quantity: initialQuantity,
  });
  initialRef.current = {
    name: initialName,
    note: initialNote,
    photos: initialPhotos,
    amountMinor: initialAmountMinor,
    quantity: initialQuantity,
  };

  useEffect(() => {
    if (!visible) return;
    applySeed(initialRef.current);
    setConfirmDelete(false);
    setSaving(false);
  }, [visible, applySeed]);

  const submit = async () => {
    // The update is awaited by the caller; the modal only closes once it lands,
    // so a second press would save twice.
    if (saving) return;
    if (draft.validate()) return;
    const payload = draft.buildPayload();
    setSaving(true);
    try {
      await onSave(
        payload.name,
        payload.note,
        photosAllowed ? payload.photos : [],
        payload.amountMinor,
        payload.quantity,
      );
      await finalizePhotos();
    } finally {
      setSaving(false);
    }
  };

  // A saved photo removed in this form must survive a cancel: the row still
  // references it, so only the files created here are discarded.
  const cancel = () => {
    if (saving) return;
    void discardPhotos();
    onCancel();
  };

  const canSave = draft.error === null && draft.name.trim().length > 0 && !saving;

  return (
    <ModalShell
      visible={visible}
      onClose={cancel}
      maxWidth={400}
      padding={16}
      overlayPadding={24}
      maxHeight="90%"
      style={styles.content}
    >
      <Text style={[styles.title, { color: c.text, fontSize: fs(18) }]}>{title}</Text>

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
              {
                height: nameInputHeight,
                lineHeight: fieldLineHeight,
              },
            ]}
          />
        </FormField>

        {numeric ? (
          <View style={styles.numericRow}>
            <FormField label={labels.item_amount_label} style={styles.amountField}>
              <ItemAmountField
                value={draft.amountDisplay}
                onChangeText={draft.onAmountChange}
                onFocus={draft.onAmountFocus}
                onBlur={draft.onAmountBlur}
                style={[styles.input, styles.amountInput, fieldSurface(c)]}
              />
            </FormField>
            <FormField label={labels.item_quantity_label}>
              <ItemQuantityField value={draft.quantity} onChange={draft.setQuantity} compact />
            </FormField>
            <FormField
              label={totalLabel}
              style={{
                width: (fs(LINE_TOTAL_SLOT_WIDTH) + fs(currencySuffixWidth(totalCurrency))) * fontScale,
                flexShrink: 0,
              }}
            >
              <View style={styles.totalValueBox}>
                <ItemLineTotal
                  amountMinor={draft.amountMinor}
                  quantity={draft.quantity}
                  fontSize={fs(15)}
                  currency={totalCurrency}
                  amountFormat={format.amountFormat}
                  style={styles.totalValue}
                />
              </View>
            </FormField>
          </View>
        ) : null}

        {flags.editShowNotes ? (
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
                  {
                    height: noteInputHeight,
                    lineHeight: fieldLineHeight,
                  },
                ]}
              />
            </FormField>
          </View>
        ) : null}

        {showPhotos ? (
          <View style={styles.photoSection}>
            <ItemPhotosField
              photos={draft.photos}
              onTakePhoto={draft.handleTakePhoto}
              onPickFromGallery={draft.handlePickFromGallery}
              onRemovePhoto={draft.handleRemovePhoto}
            />
          </View>
        ) : null}
      </ScrollView>

      {confirmDelete ? (
        <View style={styles.confirmBlock}>
          <Text style={[styles.title, { color: c.text, fontSize: fs(15) }]}>{labels.item_confirm_delete}</Text>
          <View style={styles.buttonRow}>
            <Pressable
              style={({ pressed }) => [styles.button, styles.outlinedButton, { backgroundColor: c.surface, borderColor: c.border }, pressed && styles.pressed]}
              onPress={() => setConfirmDelete(false)}
              accessibilityRole="button"
              accessibilityLabel={labels.common_cancel}
            >
              <Text style={[styles.buttonText, { color: c.text, fontSize: fs(15) }]}>{labels.common_cancel}</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.button, { backgroundColor: c.red }, pressed && styles.pressed]}
              onPress={onDelete}
              accessibilityRole="button"
              accessibilityLabel={labels.item_delete}
            >
              <Text style={[styles.buttonText, { color: c.background, fontSize: fs(15) }]}>{labels.item_delete}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          <View style={styles.buttonRow}>
            {allowDelete ? (
              <Pressable
                style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}
                onPress={() => setConfirmDelete(true)}
                accessibilityRole="button"
                accessibilityLabel={labels.item_delete}
              >
                <Text style={[styles.destructiveText, { color: c.red, fontSize: fs(15) }]}>{labels.item_delete}</Text>
              </Pressable>
            ) : (
              <View />
            )}
            <View style={styles.buttonRowRight}>
              <Pressable
                style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}
                onPress={cancel}
                accessibilityRole="button"
                accessibilityLabel={labels.common_cancel}
              >
                <Text style={[styles.buttonText, { color: c.textSecondary, fontSize: fs(15) }]}>{labels.common_cancel}</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.button, { backgroundColor: c.primary }, (!canSave || pressed) && styles.pressed, !canSave && styles.disabled]}
                disabled={!canSave}
                onPress={() => void submit()}
                accessibilityRole="button"
                accessibilityLabel={labels.item_save}
                accessibilityState={{ disabled: !canSave }}
              >
                <Text style={[styles.buttonText, { color: c.background, fontSize: fs(15) }]}>{labels.item_save}</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 8,
  },
  // The field area scrolls (and shrinks) so the enlarged name/note stay
  // reachable on small screens and with the keyboard open; the action buttons
  // below stay fixed.
  fields: {
    flexShrink: 1,
  },
  fieldsContent: {
    gap: 8,
  },
  title: {
    fontWeight: '700',
  },
  input: {
    paddingVertical: 10,
  },
  numericRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  amountField: {
    flex: 1,
    minWidth: 0,
  },
  amountInput: {
    minWidth: 0,
    height: FIELD_HEIGHT,
    paddingHorizontal: 6,
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  totalValueBox: {
    height: FIELD_HEIGHT,
    justifyContent: 'center',
  },
  totalValue: {
    width: '100%',
    fontWeight: '700',
  },
  photoSection: {
    marginTop: 0,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 0,
    gap: 8,
  },
  buttonRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  textButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  button: {
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  buttonText: {
    fontWeight: '600',
  },
  outlinedButton: {
    borderWidth: 1,
  },
  destructiveText: {
    fontWeight: '600',
  },
  pressed: {
    opacity: PRESSED_OPACITY,
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
  confirmBlock: {
    marginTop: 12,
    gap: 12,
  },
});
