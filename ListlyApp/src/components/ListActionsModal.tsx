import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useLabels } from '../hooks/useLabels';
import { withAlpha } from '../utils/color';
import { ALPHA_TINT } from './componentStyles';
import { PickerModal, PickerRow, pickerStyles } from './PickerModal';
import ModalFooter from './ModalFooter';
import { ICONS, ICON_SIZES } from '../constants/icons';
import type { IconName } from '../constants/types';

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

  const badge = (color: string, icon: IconName) => (
    <View style={[pickerStyles.iconBadge, { backgroundColor: withAlpha(color, ALPHA_TINT) }]}>
      <Ionicons name={icon} size={ICON_SIZES.sm} color={color} />
    </View>
  );

  const choose = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <PickerModal
      visible={visible}
      icon={ICONS.more}
      iconTone="neutral"
      title={labels.list_more_actions}
      onClose={onClose}
      footer={<ModalFooter closeLabel={labels.common_cancel} onClose={onClose} />}
    >
      {canMove ? (
        <PickerRow
          label={labels.list_move_to_collection}
          description={labels.list_move_description}
          onPress={() => choose(onMove)}
          accessibilityLabel={labels.list_move_to_collection}
          leading={badge(c.textSecondary, ICONS.collection)}
        />
      ) : null}
      {canCopyToList ? (
        <PickerRow
          label={labels.list_copy_to}
          description={labels.list_copy_description}
          onPress={() => choose(onCopyToList)}
          accessibilityLabel={labels.list_copy_to}
          leading={badge(c.primary, ICONS.copyToList)}
        />
      ) : null}
      {canDuplicate ? (
        <PickerRow
          label={labels.list_duplicate}
          description={labels.list_duplicate_description}
          onPress={() => choose(onDuplicate)}
          accessibilityLabel={labels.list_duplicate}
          leading={badge(c.accent, ICONS.duplicate)}
        />
      ) : null}
      {canMerge ? (
        <PickerRow
          label={labels.list_merge_into}
          description={labels.list_merge_description}
          onPress={() => choose(onMerge)}
          accessibilityLabel={labels.list_merge_into}
          leading={badge(c.warning, ICONS.merge)}
        />
      ) : null}
      <PickerRow
        label={labels.list_delete_label}
        description={labels.list_delete_description}
        destructive
        onPress={() => choose(onDelete)}
        accessibilityLabel={labels.list_delete_label}
        leading={badge(c.red, ICONS.delete)}
      />
    </PickerModal>
  );
}
