import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { PickerModal, PickerRow, pickerStyles } from './PickerModal';
import ModalFooter from './ModalFooter';
import EntityIconBadge from './EntityIconBadge';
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
  const { activeColors: c } = useConfig();

  const handleSelect = (collectionId: number | null) => {
    onSelect(collectionId);
    onClose();
  };

  const selectedCheck = (isSelected: boolean) =>
    isSelected ? <Ionicons name={ICONS.checkmark} size={20} color={c.primary} /> : null;

  const standaloneBadge = (
    <View
      style={[
        pickerStyles.iconBadge,
        { backgroundColor: c.background, borderWidth: 1, borderColor: c.border },
      ]}
    >
      <Ionicons name={ICONS.collection} size={18} color={c.textSecondary} />
    </View>
  );

  return (
    <PickerModal
      visible={visible}
      icon={ICONS.collection}
      title={title}
      onClose={onClose}
      footer={<ModalFooter closeLabel={cancelLabel} onClose={onClose} />}
    >
      <PickerRow
        label={standaloneLabel}
        selected={selectedId === null}
        selectedTint
        onPress={() => handleSelect(null)}
        accessibilityLabel={standaloneLabel}
        leading={standaloneBadge}
        trailing={selectedCheck(selectedId === null)}
      />
      {options.map(collection => (
        <PickerRow
          key={collection.id}
          label={collection.name}
          selected={selectedId === collection.id}
          selectedTint
          onPress={() => handleSelect(collection.id)}
          accessibilityLabel={collection.name}
          leading={
            <EntityIconBadge
              icon={collection.icon}
              color={collection.color}
              size={36}
              iconSize={18}
            />
          }
          trailing={selectedCheck(selectedId === collection.id)}
        />
      ))}
    </PickerModal>
  );
}
