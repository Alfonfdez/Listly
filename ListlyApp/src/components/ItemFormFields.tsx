import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { RefObject } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useNumericLayout } from '../hooks/useStackedNumericRow';
import type { useItemDraft } from '../hooks/useItemDraft';
import { useItemCalculator } from '../hooks/useItemCalculator';
import { fieldSurface } from './componentStyles';
import {
  FIELD_HEIGHT,
  ITEM_FIELD_LINE_HEIGHT,
  ITEM_FIELD_VERTICAL_PADDING,
  EDIT_ITEM_NAME_LINES,
  EDIT_ITEM_NOTE_LINES,
} from '../constants/layout';
import { MAX_ITEM_NAME_LENGTH, MAX_ITEM_NOTE_LENGTH, KEYBOARD_SETTLE_MS } from '../constants/types';
import { CURRENCY_NONE, getCurrencySymbol, usesCurrencyCode } from '../constants/currencies';
import type { AmountFormatOptions } from '../utils/numeric';
import {
  ItemAmountField,
  ItemLineTotal,
  ItemNameField,
  ItemNoteField,
  ItemQuantityField,
  lineTotalSlotWidth,
} from './ItemFields';
import ItemPhotosField from './ItemPhotosField';
import EntityTimestamps from './EntityTimestamps';
import CalculatorModal from './CalculatorModal';
import CalculatorTrigger from './CalculatorTrigger';
import FormField from './FormField';
import CharCounter from './CharCounter';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

// The web focus ring is painted outside the field; the scroller clips
// horizontally, so it needs this much room on each side.
const FOCUS_RING_ROOM = 4;
const NOTE_FOCUS_MARGIN = 8;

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
  const fs = useFontSize();
  const { fontScale } = useWindowDimensions();
  const labels = useLabels();
  const numericLayout = useNumericLayout();
  const stacked = numericLayout !== 'inline';
  const wideTotal = numericLayout === 'wide';
  const calculator = useItemCalculator({
    amountMinor: draft.amountMinor,
    amountFormat: format.amountFormat,
    onAmountChange: draft.onAmountChange,
  });

  const focusNote = () => {
    const y = Math.max(0, noteBlockY.current - NOTE_FOCUS_MARGIN);
    setTimeout(() => fieldsRef.current?.scrollTo({ y, animated: true }), KEYBOARD_SETTLE_MS);
  };

  // The modal row has room for 1-2 character symbols inline; a 3-letter code
  // moves to the Total label so the Amount input keeps a usable width.
  const totalHasCode = usesCurrencyCode(format.currency);
  const totalCurrency = totalHasCode ? CURRENCY_NONE : format.currency;
  const totalLabel = totalHasCode
    ? `${labels.item_line_total_label} (${getCurrencySymbol(format.currency)})`
    : labels.item_line_total_label;
  // Fixed 3-line name / 7-line note heights so longer text scrolls inside the
  // field instead of growing the modal.
  const fieldLineHeight = fs(ITEM_FIELD_LINE_HEIGHT);
  const nameInputHeight = fieldLineHeight * EDIT_ITEM_NAME_LINES + ITEM_FIELD_VERTICAL_PADDING;
  const noteInputHeight = fieldLineHeight * EDIT_ITEM_NOTE_LINES + ITEM_FIELD_VERTICAL_PADDING;

  const amountField = (
    <FormField
      label={labels.item_amount_label}
      style={stacked ? undefined : styles.amountField}
      right={(
        <CalculatorTrigger variant="inline" onPress={calculator.open} />
      )}
    >
      <ItemAmountField
        value={draft.amountDisplay}
        onChangeText={draft.onAmountChange}
        onFocus={draft.onAmountFocus}
        onBlur={draft.onAmountBlur}
        style={[styles.input, styles.amountInput, fieldSurface(c)]}
      />
    </FormField>
  );

  const quantityField = (
    <FormField label={labels.item_quantity_label}>
      <ItemQuantityField value={draft.quantity} onChange={draft.setQuantity} compact />
    </FormField>
  );

  const totalField = (
    <FormField
      label={totalLabel}
      style={wideTotal
        ? styles.totalFieldWide
        : {
          width: lineTotalSlotWidth(totalCurrency, fs, fontScale),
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
  );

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

        {numeric ? (
          wideTotal ? (
            <View style={styles.numericStack}>
              {amountField}
              {quantityField}
              {totalField}
            </View>
          ) : stacked ? (
            <View style={styles.numericStack}>
              {amountField}
              <View style={styles.numericRow}>
                {quantityField}
                <View style={styles.numericSpacer} />
                {totalField}
              </View>
            </View>
          ) : (
            <View style={styles.numericRow}>
              {amountField}
              {quantityField}
              {totalField}
            </View>
          )
        ) : null}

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
            <ItemPhotosField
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
  numericRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  numericStack: {
    gap: 6,
  },
  numericSpacer: {
    flex: 1,
  },
  amountField: {
    flex: 1,
    minWidth: 0,
  },
  amountInput: {
    minWidth: 0,
    height: FIELD_HEIGHT,
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  totalFieldWide: {
    alignSelf: 'stretch',
  },
  totalValueBox: {
    height: FIELD_HEIGHT,
    justifyContent: 'center',
  },
  totalValue: {
    width: '100%',
    fontWeight: FONT_WEIGHT.bold,
  },
  photoSection: {
    marginTop: 0,
  },
});
