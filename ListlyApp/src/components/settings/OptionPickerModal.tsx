import { useCallback, useEffect, useRef } from 'react';
import { ScrollView, type LayoutChangeEvent } from 'react-native';
import { PickerModal } from '../PickerModal';
import ModalFooter from '../ModalFooter';
import type { Option } from './SelectorInline';
import OptionPickerEmptyState from './OptionPickerEmptyState';
import OptionPickerOptionRow from './OptionPickerOptionRow';
import OptionPickerSearchField from './OptionPickerSearchField';
import { useOptionPickerState } from '../../hooks/useOptionPickerState';
import { useLabels } from '../../hooks/useLabels';
import { selectedOptionScrollOffset } from '../../utils/pickerScroll';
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

  const scrollRef = useRef<ScrollView>(null);
  const selectedLayoutRef = useRef<{ y: number; height: number } | null>(null);
  const viewportHeightRef = useRef(0);
  const contentHeightRef = useRef(0);
  const pendingScrollRef = useRef(false);

  const scrollToSelectedIfNeeded = useCallback(() => {
    if (!pendingScrollRef.current) return;
    const selectedLayout = selectedLayoutRef.current;
    const viewportHeight = viewportHeightRef.current;
    const contentHeight = contentHeightRef.current;
    if (!selectedLayout || viewportHeight <= 0 || contentHeight <= 0) return;
    // A layout event can arrive before the content-size event that reflects the
    // full list; do not consume the pending scroll against an undersized height.
    if (contentHeight + 1 < selectedLayout.y + selectedLayout.height) return;
    const offset = selectedOptionScrollOffset({
      rowY: selectedLayout.y,
      rowHeight: selectedLayout.height,
      viewportHeight,
      contentHeight,
    });
    if (offset !== null) {
      const scroller = scrollRef.current;
      if (!scroller) return;
      scroller.scrollTo({ y: offset, animated: false });
    }
    pendingScrollRef.current = false;
  }, []);

  const handleSelectedLayout = useCallback((event: LayoutChangeEvent) => {
    const { y, height } = event.nativeEvent.layout;
    selectedLayoutRef.current = { y, height };
    scrollToSelectedIfNeeded();
  }, [scrollToSelectedIfNeeded]);

  const handleViewportLayout = useCallback((event: LayoutChangeEvent) => {
    viewportHeightRef.current = event.nativeEvent.layout.height;
    scrollToSelectedIfNeeded();
  }, [scrollToSelectedIfNeeded]);

  const handleContentSizeChange = useCallback((_width: number, height: number) => {
    contentHeightRef.current = height;
    scrollToSelectedIfNeeded();
  }, [scrollToSelectedIfNeeded]);

  useEffect(() => {
    if (!visible) {
      pendingScrollRef.current = false;
      selectedLayoutRef.current = null;
      viewportHeightRef.current = 0;
      contentHeightRef.current = 0;
      return;
    }
    pendingScrollRef.current = true;
    scrollToSelectedIfNeeded();
  }, [visible, scrollToSelectedIfNeeded]);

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
      onScrollLayout={handleViewportLayout}
      onScrollContentSizeChange={handleContentSizeChange}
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
            onLayout={option.value === selected ? handleSelectedLayout : undefined}
            icon={option.icon}
          />
        ))
      )}
    </PickerModal>
  );
}
