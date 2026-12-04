import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useItemDisplayFlags } from '../hooks/useItemDisplayFlags';
import { fieldSurface, MODAL_MAX_HEIGHT, MODAL_OVERLAY_PADDING, MODAL_PADDING, MODAL_SIZES } from './componentStyles';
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
import { logError, ERROR_SCOPE } from '../utils/errors';
import { useAmountFormat } from '../hooks/useAmountFormat';
import { currencySuffixWidth, getCurrencySymbol, usesCurrencyCode } from '../constants/currencies';
import type { AmountFormatOptions } from '../utils/numeric';
import { ItemAmountField, ItemLineTotal, ItemNameField, ItemNoteField, ItemQuantityField } from './ItemFields';
import ItemPhotosField from './ItemPhotosField';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import { ICONS } from '../constants/icons';
import FormField from './FormField';
import CharCounter from './CharCounter';
import { TYPE_SCALE } from '../constants/typography';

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

// The web focus ring is painted outside the field; the scroller clips
// horizontally, so it needs this much room on each side.
const FOCUS_RING_ROOM = 4;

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
    } catch (error) {
      // Keep the modal and its photos so the user can retry or cancel.
      logError(ERROR_SCOPE.saveEntity, error);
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
      maxWidth={MODAL_SIZES.wide}
      padding={MODAL_PADDING.compact}
      overlayPadding={MODAL_OVERLAY_PADDING.compact}
      maxHeight={MODAL_MAX_HEIGHT.tall}
      style={styles.content}
    >
      <ModalHeader
        icon={allowDelete ? ICONS.edit : ICONS.add}
        title={title}
        style={styles.header}
      />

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
                  fontSize={fs(TYPE_SCALE.control)}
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
          <Text style={[styles.confirmTitle, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
            {labels.item_confirm_delete}
          </Text>
          <ModalFooter
            cancelLabel={labels.common_cancel}
            onCancel={() => setConfirmDelete(false)}
            confirmLabel={labels.item_delete}
            onConfirm={onDelete}
            destructive
          />
        </View>
      ) : (
        <ModalFooter
          dangerAction={allowDelete
            ? {
              label: labels.item_delete,
              onPress: () => setConfirmDelete(true),
            }
            : undefined}
          cancelLabel={labels.common_cancel}
          onCancel={cancel}
          confirmLabel={labels.item_save}
          onConfirm={() => void submit()}
          confirmDisabled={!canSave}
        />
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
  header: {
    marginBottom: 4,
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
  confirmBlock: {
    marginTop: 12,
    gap: 12,
  },
  confirmTitle: {
    fontWeight: '700',
  },
});
