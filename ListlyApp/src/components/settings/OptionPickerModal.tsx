import { PickerModal } from '../PickerModal';
import ModalFooter from '../ModalFooter';
import type { Option } from './SelectorInline';
import OptionPickerOptionRow from './OptionPickerOptionRow';
import OptionPickerSearchField from './OptionPickerSearchField';
import { useOptionPickerState } from '../../hooks/useOptionPickerState';
import { MODAL_TONES, type IconName } from '../../constants/types';
import { ICONS } from '../../constants/icons';
import type { ModalTone } from '../ModalHeader';

interface Props<T extends string> {
  visible: boolean;
  title: string;
  options: Option<T>[];
  selected: T;
  cancelLabel: string;
  confirmLabel: string;
  onSelect: (value: T) => void;
  onClose: () => void;
  searchable?: boolean;
  icon?: IconName;
  iconTone?: ModalTone;
}

export default function OptionPickerModal<T extends string>({
  visible,
  title,
  options,
  selected,
  cancelLabel,
  confirmLabel,
  onSelect,
  onClose,
  searchable = false,
  icon = ICONS.list,
  iconTone = MODAL_TONES.primary,
}: Props<T>) {
  const {
    temp,
    query,
    setQuery,
    visibleOptions,
    selectOption,
    confirm,
  } = useOptionPickerState({
    visible,
    options,
    selected,
    searchable,
    onSelect,
    onClose,
  });

  if (!visible) return null;

  return (
    <PickerModal
      visible={visible}
      icon={icon}
      iconTone={iconTone}
      title={title}
      onClose={onClose}
      footer={
        <ModalFooter
          cancelLabel={cancelLabel}
          confirmLabel={confirmLabel}
          onCancel={onClose}
          onConfirm={confirm}
        />
      }
    >
      {searchable ? (
        <OptionPickerSearchField value={query} onChangeText={setQuery} />
      ) : null}
      {visibleOptions.map(option => (
        <OptionPickerOptionRow
          key={option.value}
          label={option.label}
          selected={option.value === temp}
          onPress={() => selectOption(option.value)}
          icon={option.icon}
        />
      ))}
    </PickerModal>
  );
}
