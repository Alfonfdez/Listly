import { useCallback, useState, type ReactNode } from 'react';
import { filterOptionsByQuery } from '../utils/optionFilter';
import { useResetOnOpen } from './useResetOnOpen';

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

  const resetOnOpen = useCallback(() => {
    setTemp(selected);
    setQuery('');
  }, [selected]);
  useResetOnOpen(visible, resetOnOpen);

  const visibleOptions = filterOptionsByQuery(options, query, searchable);

  const selectOption = useCallback((value: T) => {
    setTemp(value);
  }, []);

  const confirm = useCallback(() => {
    onSelect(temp);
    onClose();
  }, [onSelect, onClose, temp]);

  return {
    temp,
    query,
    setQuery,
    visibleOptions,
    selectOption,
    confirm,
  };
}
