import { useRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useItemDisplayFlags } from '../hooks/useItemDisplayFlags';
import { MODAL_MAX_HEIGHT, MODAL_OVERLAY_PADDING, MODAL_PADDING, MODAL_SIZES } from './componentStyles';
import { useResolvedAmountFormat } from '../hooks/useResolvedAmountFormat';
import { useItemFormModal } from '../hooks/useItemFormModal';
import type { AmountFormatOptions } from '../utils/numeric';
import ItemFormFields from './ItemFormFields';
import ItemFormFooter from './ItemFormFooter';
import ModalShell from './ModalShell';
import ModalHeader from './ModalHeader';
import { ICONS } from '../constants/icons';
import { SPACING } from '../constants/layout';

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
  /** Record timestamps shown read-only under the fields. */
  createdAt?: string;
  updatedAt?: string | null;
  onCancel: () => void;
  onSave: (
    name: string,
    note: string | null,
    photos: string[],
    amountMinor: number | null,
    quantity: number,
  ) => Promise<void>;
  onDelete: () => Promise<boolean>;
}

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
  createdAt,
  updatedAt,
  onCancel,
  onSave,
  onDelete,
}: Props) {
  const flags = useItemDisplayFlags(numeric);
  const showPhotos = flags.editShowPhotos && photosAllowed;
  const format = useResolvedAmountFormat(amountFormat);
  // The modal scrolls its fields; focusing the note lifts it into view once the
  // keyboard has finished resizing the layout.
  const fieldsRef = useRef<ScrollView>(null);
  const noteBlockY = useRef(0);

  const {
    draft,
    confirmDelete,
    openDeleteConfirm,
    closeDeleteConfirm,
    submit,
    deleteItem,
    cancel,
    canSave,
  } = useItemFormModal({
    visible,
    initialName,
    initialNote,
    initialPhotos,
    existingNames,
    numeric,
    photosAllowed,
    amountFormat: format.amountFormat,
    initialAmountMinor,
    initialQuantity,
    onSave,
    onDelete,
    onCancel,
  });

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

      <ItemFormFields
        draft={draft}
        numeric={numeric}
        showNotes={flags.editShowNotes}
        showPhotos={showPhotos}
        format={format}
        fieldsRef={fieldsRef}
        noteBlockY={noteBlockY}
        createdAt={createdAt}
        updatedAt={updatedAt}
      />

      <ItemFormFooter
        allowDelete={allowDelete}
        confirmDelete={confirmDelete}
        canSave={canSave}
        onOpenDeleteConfirm={openDeleteConfirm}
        onCloseDeleteConfirm={closeDeleteConfirm}
        onDelete={() => void deleteItem()}
        onCancel={cancel}
        onSubmit={() => void submit()}
      />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: SPACING.sm,
  },
  header: {
    marginBottom: SPACING.xs,
  },
});
