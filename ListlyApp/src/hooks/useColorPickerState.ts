import { useCallback, useState } from 'react';
import { useResetOnOpen } from './useResetOnOpen';

interface Options {
  visible: boolean;
  selectedColor: string | null;
  fallbackColor: string;
  onSelect: (color: string) => void;
  onClose: () => void;
}

/** Draft color, reset-on-open and confirm behavior for the color picker modal. */
export function useColorPickerState({
  visible,
  selectedColor,
  fallbackColor,
  onSelect,
  onClose,
}: Options) {
  const [tempColor, setTempColor] = useState(selectedColor ?? fallbackColor);

  const resetOnOpen = useCallback(() => {
    setTempColor(selectedColor ?? fallbackColor);
  }, [selectedColor, fallbackColor]);
  useResetOnOpen(visible, resetOnOpen);

  const selectColor = useCallback((hex: string) => {
    setTempColor(hex);
  }, []);

  const confirm = useCallback(() => {
    onSelect(tempColor);
    onClose();
  }, [onSelect, onClose, tempColor]);

  return { tempColor, selectColor, confirm };
}
