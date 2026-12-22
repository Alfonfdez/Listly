import { StyleSheet, Text, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import ModalFooter from './ModalFooter';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';
import { SPACING } from '../constants/layout';

interface Props {
  allowDelete: boolean;
  confirmDelete: boolean;
  canSave: boolean;
  onOpenDeleteConfirm: () => void;
  onCloseDeleteConfirm: () => void;
  onDelete: () => void;
  onCancel: () => void;
  onSubmit: () => void;
}

/** Normal and delete-confirmation footers for the item edit modal. */
export default function ItemFormFooter({
  allowDelete,
  confirmDelete,
  canSave,
  onOpenDeleteConfirm,
  onCloseDeleteConfirm,
  onDelete,
  onCancel,
  onSubmit,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  if (confirmDelete) {
    return (
      <View style={styles.confirmBlock}>
        <Text style={[textWeightStyles.bold, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}>
          {labels.item_confirm_delete}
        </Text>
        <ModalFooter
          cancelLabel={labels.common_cancel}
          onCancel={onCloseDeleteConfirm}
          confirmLabel={labels.item_delete}
          onConfirm={onDelete}
          destructive
        />
      </View>
    );
  }

  return (
    <ModalFooter
      dangerAction={allowDelete
        ? {
          label: labels.item_delete,
          onPress: onOpenDeleteConfirm,
        }
        : undefined}
      cancelLabel={labels.common_cancel}
      onCancel={onCancel}
      confirmLabel={labels.item_save}
      onConfirm={onSubmit}
      confirmDisabled={!canSave}
    />
  );
}

const styles = StyleSheet.create({
  confirmBlock: {
    marginTop: SPACING.md,
    gap: SPACING.md,
  },
});
