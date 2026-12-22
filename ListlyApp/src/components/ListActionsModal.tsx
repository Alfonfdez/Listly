import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { PickerModal } from './PickerModal';
import ModalFooter from './ModalFooter';
import ListActionRow from './ListActionRow';
import { MODAL_TONES } from '../constants/types';
import { ICONS } from '../constants/icons';

interface Props {
  visible: boolean;
  canCopyToList: boolean;
  canMove: boolean;
  canMerge: boolean;
  canDuplicate: boolean;
  onCopyToList: () => void;
  onMove: () => void;
  onMerge: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onClose: () => void;
}

/**
 * The list's secondary actions, opened from the "More actions" header button.
 * Each row explains itself; the order runs from reversible to destructive.
 */
export default function ListActionsModal({
  visible,
  canCopyToList,
  canMove,
  canMerge,
  canDuplicate,
  onCopyToList,
  onMove,
  onMerge,
  onDuplicate,
  onDelete,
  onClose,
}: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();

  const choose = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <PickerModal
      visible={visible}
      icon={ICONS.more}
      iconTone={MODAL_TONES.neutral}
      title={labels.list_more_actions}
      onClose={onClose}
      footer={<ModalFooter closeLabel={labels.common_cancel} onClose={onClose} />}
    >
      {canMove ? (
        <ListActionRow
          icon={ICONS.collection}
          color={c.textSecondary}
          label={labels.list_move_to_collection}
          description={labels.list_move_description}
          onPress={() => choose(onMove)}
        />
      ) : null}
      {canCopyToList ? (
        <ListActionRow
          icon={ICONS.copyToList}
          color={c.primary}
          label={labels.list_copy_to}
          description={labels.list_copy_description}
          onPress={() => choose(onCopyToList)}
        />
      ) : null}
      {canDuplicate ? (
        <ListActionRow
          icon={ICONS.duplicate}
          color={c.accent}
          label={labels.list_duplicate}
          description={labels.list_duplicate_description}
          onPress={() => choose(onDuplicate)}
        />
      ) : null}
      {canMerge ? (
        <ListActionRow
          icon={ICONS.merge}
          color={c.warning}
          label={labels.list_merge_into}
          description={labels.list_merge_description}
          onPress={() => choose(onMerge)}
        />
      ) : null}
      <ListActionRow
        icon={ICONS.delete}
        color={c.red}
        label={labels.list_delete_label}
        description={labels.list_delete_description}
        destructive
        onPress={() => choose(onDelete)}
      />
    </PickerModal>
  );
}
