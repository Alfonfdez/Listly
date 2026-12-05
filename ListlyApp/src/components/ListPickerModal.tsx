import EntityPickerModal from './EntityPickerModal';
import type { ListWithCounts } from '../database/types';
import type { IconName } from '../constants/types';
import type { ModalTone } from './ModalHeader';

interface Props {
  visible: boolean;
  title: string;
  options: ListWithCounts[];
  excludeListId: number;
  cancelLabel: string;
  onSelect: (list: ListWithCounts) => void;
  onClose: () => void;
  subtitle?: string;
  emptyLabel?: string;
  icon?: IconName;
  iconTone?: ModalTone;
}

/** Picks another list to copy/merge into; the source list is hidden. */
export default function ListPickerModal({
  visible,
  title,
  options,
  excludeListId,
  cancelLabel,
  onSelect,
  onClose,
  subtitle,
  emptyLabel,
  icon,
  iconTone,
}: Props) {
  return (
    <EntityPickerModal
      visible={visible}
      title={title}
      subtitle={subtitle}
      icon={icon}
      iconTone={iconTone}
      options={options.map(list => ({
        id: list.id,
        name: list.name,
        icon: list.icon,
        color: list.color,
      }))}
      excludeId={excludeListId}
      cancelLabel={cancelLabel}
      emptyLabel={emptyLabel}
      onSelect={id => {
        const list = options.find(candidate => candidate.id === id);
        if (list) onSelect(list);
      }}
      onClose={onClose}
    />
  );
}
