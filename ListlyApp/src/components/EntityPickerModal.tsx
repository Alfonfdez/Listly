import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { PickerModal, PickerRow, pickerStyles } from './PickerModal';
import ModalFooter from './ModalFooter';
import EntityIconBadge from './EntityIconBadge';
import { ICONS, ICON_SIZES } from '../constants/icons';
import type { IconName } from '../constants/types';
import type { ModalTone } from './ModalHeader';
import { TYPE_SCALE } from '../constants/typography';

export interface EntityOption {
  id: number;
  name: string;
  /** A stored Ionicon name (validated when picked in the editor). */
  icon: string;
  color: string;
}

interface StandaloneOption {
  label: string;
  selected: boolean;
  onPress: () => void;
}

interface Props {
  visible: boolean;
  title: string;
  subtitle?: string;
  icon?: IconName;
  iconTone?: ModalTone;
  options: EntityOption[];
  cancelLabel: string;
  onSelect: (id: number) => void;
  onClose: () => void;
  /** Rows with this id are hidden (the current source list). */
  excludeId?: number;
  /** Present => selection mode: check mark and tinted selected row. */
  selectedId?: number | null;
  /** Optional "standalone" row shown before the entities. */
  standalone?: StandaloneOption;
  emptyLabel?: string;
}

/**
 * Shared picker for lists and collections: entity badge + name rows, either
 * navigating (chevron) or selecting (check mark). The wrappers keep the
 * feature-specific props; this owns the row layout and close-on-pick.
 */
export default function EntityPickerModal({
  visible,
  title,
  subtitle,
  icon,
  iconTone,
  options,
  cancelLabel,
  onSelect,
  onClose,
  excludeId,
  selectedId,
  standalone,
  emptyLabel,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const selecting = selectedId !== undefined;
  const available = excludeId === undefined
    ? options
    : options.filter(option => option.id !== excludeId);
  const showEmpty = !standalone && available.length === 0;

  const pick = (id: number) => {
    onSelect(id);
    onClose();
  };

  const selectedCheck = (isSelected: boolean) =>
    isSelected ? <Ionicons name={ICONS.checkmark} size={ICON_SIZES.md} color={c.primary} /> : null;

  const renderRow = (option: EntityOption) => (
    <PickerRow
      key={option.id}
      label={option.name}
      selected={selecting && selectedId === option.id}
      selectedTint={selecting}
      onPress={() => pick(option.id)}
      accessibilityLabel={option.name}
      leading={
        <EntityIconBadge
          icon={option.icon}
          color={option.color}
          size={pickerStyles.iconBadge.width}
          iconSize={ICON_SIZES.sm}
        />
      }
      trailing={
        selecting
          ? selectedCheck(selectedId === option.id)
          : <Ionicons name={ICONS.chevronForward} size={ICON_SIZES.sm} color={c.textSecondary} />
      }
    />
  );

  return (
    <PickerModal
      visible={visible}
      icon={icon}
      iconTone={iconTone}
      title={title}
      subtitle={subtitle}
      onClose={onClose}
      footer={<ModalFooter closeLabel={cancelLabel} onClose={onClose} />}
    >
      {standalone ? (
        <PickerRow
          label={standalone.label}
          selected={standalone.selected}
          selectedTint
          onPress={() => {
            standalone.onPress();
            onClose();
          }}
          accessibilityLabel={standalone.label}
          leading={
            <View
              style={[
                pickerStyles.iconBadge,
                { backgroundColor: c.background, borderWidth: 1, borderColor: c.border },
              ]}
            >
              <Ionicons name={ICONS.collection} size={ICON_SIZES.sm} color={c.textSecondary} />
            </View>
          }
          trailing={selectedCheck(standalone.selected)}
        />
      ) : null}
      {showEmpty ? (
        <Text style={[styles.empty, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>
          {emptyLabel ?? labels.list_picker_empty}
        </Text>
      ) : (
        available.map(renderRow)
      )}
    </PickerModal>
  );
}

const styles = StyleSheet.create({
  empty: {
    textAlign: 'center',
    paddingVertical: 20,
  },
});
