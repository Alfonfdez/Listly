import { useCallback, useEffect, useRef, useState } from 'react';
import type { TextInput } from 'react-native';
import { clampQuantity } from '../utils/numeric';
import { quantityFromDigits, sanitizeQuantityDigits } from '../utils/quantityInput';

/** Input state for the quantity stepper: typed text, focus retention and clamping. */
export function useQuantityStepperInput(value: number, onChange: (value: number) => void) {
  const inputRef = useRef<TextInput>(null);
  const focused = useRef(false);
  // `text` allows the field to be empty while typing; it normalises on blur.
  const [text, setText] = useState(String(value));

  useEffect(() => {
    if (!focused.current) setText(String(value));
  }, [value]);

  const apply = useCallback((next: number) => {
    const clamped = clampQuantity(next);
    setText(String(clamped));
    onChange(clamped);
  }, [onChange]);

  const changeText = useCallback((raw: string) => {
    const digits = sanitizeQuantityDigits(raw);
    setText(digits);
    onChange(quantityFromDigits(digits));
  }, [onChange]);

  const handleFocus = useCallback(() => {
    focused.current = true;
  }, []);

  const handleBlur = useCallback(() => {
    focused.current = false;
    setText(String(value));
  }, [value]);

  const handleSubmitEditing = useCallback(() => {
    focused.current = false;
    setText(String(value));
    inputRef.current?.blur();
  }, [value]);

  return {
    inputRef,
    text,
    apply,
    changeText,
    handleFocus,
    handleBlur,
    handleSubmitEditing,
  };
}
