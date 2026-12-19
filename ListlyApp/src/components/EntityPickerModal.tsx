import { StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { PickerModal } from './PickerModal';
import ModalFooter from './ModalFooter';
import EntityPickerStandaloneRow from './EntityPickerStandaloneRow';
import EntityPickerOptionRow, { type EntityOption } from './EntityPickerOptionRow';
import type { IconName } from '../constants/types';
import type { ModalTone } from './ModalHeader';
import { TYPE_SCALE } from '../constants/typography';

export type { EntityOption } from './EntityPickerOptionRow';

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
        <EntityPickerStandaloneRow
          label={standalone.label}
          selected={standalone.selected}
          onPress={() => {
            standalone.onPress();
            onClose();
          }}
        />
      ) : null}
      {showEmpty ? (
        <Text style={[styles.empty, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>
          {emptyLabel ?? labels.list_picker_empty}
        </Text>
      ) : (
        available.map(option => (
          <EntityPickerOptionRow
            key={option.id}
            option={option}
            selecting={selecting}
            selected={selecting && selectedId === option.id}
            onPress={() => pick(option.id)}
          />
        ))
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
