import EntityPickerModal from './EntityPickerModal';
import { ICONS } from '../constants/icons';
import type { CollectionWithCounts } from '../database/types';

interface Props {
  visible: boolean;
  title: string;
  options: CollectionWithCounts[];
  selectedId: number | null;
  standaloneLabel: string;
  cancelLabel: string;
  onSelect: (collectionId: number | null) => void;
  onClose: () => void;
}

/** Picks a collection, with a standalone row for "not in a collection". */
export default function CollectionPickerModal({
  visible,
  title,
  options,
  selectedId,
  standaloneLabel,
  cancelLabel,
  onSelect,
  onClose,
}: Props) {
  return (
    <EntityPickerModal
      visible={visible}
      title={title}
      icon={ICONS.collection}
      options={options.map(collection => ({
        id: collection.id,
        name: collection.name,
        icon: collection.icon,
        color: collection.color,
      }))}
      selectedId={selectedId}
      standalone={{
        label: standaloneLabel,
        selected: selectedId === null,
        onPress: () => onSelect(null),
      }}
      cancelLabel={cancelLabel}
      onSelect={onSelect}
      onClose={onClose}
    />
  );
}
