import { PickerModal } from '../PickerModal';
import ModalFooter from '../ModalFooter';
import type { Option } from './SelectorInline';
import OptionPickerEmptyState from './OptionPickerEmptyState';
import OptionPickerOptionRow from './OptionPickerOptionRow';
import OptionPickerSearchField from './OptionPickerSearchField';
import { useOptionPickerState } from '../../hooks/useOptionPickerState';
import { useSelectedOptionScroll } from '../../hooks/useSelectedOptionScroll';
import { useLabels } from '../../hooks/useLabels';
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
  const labels = useLabels();
  const {
    temp,
    query,
    setQuery,
    visibleOptions,
    selectOption,
    confirm,
    canConfirm,
  } = useOptionPickerState({
    visible,
    options,
    selected,
    searchable,
    onSelect,
    onClose,
  });

  const {
    scrollRef,
    onSelectedRowLayout,
    onScrollLayout,
    onContentSizeChange,
  } = useSelectedOptionScroll(visible);

  if (!visible) return null;

  return (
    <PickerModal
      visible={visible}
      icon={icon}
      iconTone={iconTone}
      title={title}
      onClose={onClose}
      top={searchable ? (
        <OptionPickerSearchField value={query} onChangeText={setQuery} />
      ) : null}
      scrollRef={scrollRef}
      onScrollLayout={onScrollLayout}
      onScrollContentSizeChange={onContentSizeChange}
      footer={
        <ModalFooter
          cancelLabel={cancelLabel}
          confirmLabel={confirmLabel}
          confirmDisabled={!canConfirm}
          onCancel={onClose}
          onConfirm={confirm}
        />
      }
    >
      {visibleOptions.length === 0 ? (
        <OptionPickerEmptyState
          icon={icon}
          message={labels.picker_no_results}
          hint={searchable ? labels.picker_no_results_hint : undefined}
        />
      ) : (
        visibleOptions.map(option => (
          <OptionPickerOptionRow
            key={option.value}
            label={option.label}
            selected={option.value === temp}
            onPress={() => selectOption(option.value)}
            onLayout={option.value === selected ? onSelectedRowLayout : undefined}
            icon={option.icon}
          />
        ))
      )}
    </PickerModal>
  );
}
