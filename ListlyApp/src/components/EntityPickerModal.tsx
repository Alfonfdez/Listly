import { PickerModal } from './PickerModal';
import ModalFooter from './ModalFooter';
import EntityPickerStandaloneRow from './EntityPickerStandaloneRow';
import EntityPickerOptionList from './EntityPickerOptionList';
import type { EntityOption } from './EntityPickerOptionRow';
import type { IconName } from '../constants/types';
import type { ModalTone } from './ModalHeader';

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
  const selecting = selectedId !== undefined;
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
      <EntityPickerOptionList
        options={options}
        selecting={selecting}
        selectedId={selectedId}
        excludeId={excludeId}
        hideEmpty={Boolean(standalone)}
        emptyLabel={emptyLabel}
        onPick={pick}
      />
    </PickerModal>
  );
}
