import { useCallback, useState, type ReactNode } from 'react';
import { filterOptionsByQuery } from '../utils/optionFilter';

export interface OptionPickerStateOption<T extends string> {
  label: string;
  value: T;
  icon?: ReactNode;
}

interface Options<T extends string> {
  visible: boolean;
  options: OptionPickerStateOption<T>[];
  selected: T;
  searchable: boolean;
  onSelect: (value: T) => void;
  onClose: () => void;
}

/** Draft selection, search query and reset-on-open behavior for the option picker. */
export function useOptionPickerState<T extends string>({
  visible,
  options,
  selected,
  searchable,
  onSelect,
  onClose,
}: Options<T>) {
  const [temp, setTemp] = useState<T>(selected);
  const [query, setQuery] = useState('');
  const [wasVisible, setWasVisible] = useState(visible);
  const [lastSelected, setLastSelected] = useState(selected);

  // Reset synchronously when opening (or when the selected value changes while
  // open) so the first committed render already shows the full list with an
  // empty search, instead of a stale filtered render before an effect runs.
  const opening = visible && !wasVisible;
  const selectionChanged = visible && selected !== lastSelected;
  if (visible !== wasVisible) setWasVisible(visible);
  if (selected !== lastSelected) setLastSelected(selected);
  if (opening || selectionChanged) {
    setTemp(selected);
    setQuery('');
  }

  const visibleOptions = filterOptionsByQuery(options, query, searchable);
  const canConfirm = temp !== selected
    && visibleOptions.some(option => option.value === temp);

  const selectOption = useCallback((value: T) => {
    setTemp(value);
  }, []);

  const confirm = useCallback(() => {
    if (!canConfirm) return;
    onSelect(temp);
    onClose();
  }, [canConfirm, onSelect, onClose, temp]);

  return {
    temp,
    query,
    setQuery,
    visibleOptions,
    selectOption,
    confirm,
    canConfirm,
  };
}
