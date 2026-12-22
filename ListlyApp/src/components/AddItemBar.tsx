import { ITEM_FORM_TEST_IDS } from '../constants/testIds';
import { StyleSheet, View } from 'react-native';
import type { Item } from '../database/types';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { useAddItemBarLayout } from '../hooks/useAddItemBarLayout';
import type { AddItemSubmitOverride } from '../hooks/useAddItemSubmit';
import type { AmountFormatOptions } from '../utils/numeric';
import { useAddItemComposer } from '../hooks/useAddItemComposer';
import AddItemInputRow from './AddItemInputRow';
import AddItemDetails from './AddItemDetails';
import AddItemNumericFields from './AddItemNumericFields';
import CalculatorModal from './CalculatorModal';
import FieldError from './FieldError';
import { SPACING } from '../constants/layout';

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
    <View testID={ITEM_FORM_TEST_IDS.addItemBar} style={[styles.addRow, { backgroundColor: c.surface, borderTopColor: c.border }]}>
      {draft.error ? (
        <FieldError message={labels[draft.error]} style={styles.errorText} />
      ) : null}
      <AddItemInputRow
        draft={draft}
        nameAtMax={nameAtMax}
        adding={adding}
        controlHeight={controlHeight}
        canAddDetails={canAddDetails}
        noteExpanded={noteExpanded}
        onToggleNoteExpanded={toggleNoteExpanded}
        onSubmit={() => void submit()}
      />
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
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xsMid,
    paddingBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  errorText: {
    paddingHorizontal: SPACING.xs,
  },
});
