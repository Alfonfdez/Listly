import { useLabels } from '../hooks/useLabels';
import type { IconName } from '../constants/types';
import OptionPickerModal from './settings/OptionPickerModal';
import type { Option } from './settings/SelectorInline';

interface Props<T extends string> {
  visible: boolean;
  title: string;
  icon: IconName;
  options: Option<T>[];
  selected: T;
  searchable?: boolean;
  onSelect: (value: T) => void;
  onClose: () => void;
}

/** Option picker used by the currency and decimal-separator selectors. */
export default function NumericFormatPicker<T extends string>({
  visible,
  title,
  icon,
  options,
  selected,
  searchable = false,
  onSelect,
  onClose,
}: Props<T>) {
  const labels = useLabels();

  return (
    <OptionPickerModal
      visible={visible}
      title={title}
      icon={icon}
      options={options}
      selected={selected}
      cancelLabel={labels.common_cancel}
      confirmLabel={labels.common_select}
      onSelect={onSelect}
      onClose={onClose}
      searchable={searchable}
    />
  );
}
