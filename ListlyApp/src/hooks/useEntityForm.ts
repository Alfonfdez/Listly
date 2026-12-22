import { useCallback, useEffect, useRef, useState } from 'react';
import { useColorSelection } from './useColorSelection';
import { DEBOUNCE_MS, type IconName } from '../constants/types';
import type { Translations } from '../i18n/en';
import { ERROR_SCOPE, logError } from '../utils/errors';
import { toSingleLine } from '../utils/text';
import { resolveEntityFormState } from '../utils/entityFormState';

export type StringTranslationKey = {
  [K in keyof Translations]: Translations[K] extends string ? K : never;
}[keyof Translations];

export interface EntityFormData {
  name: string;
  icon: IconName;
  color: string;
}

interface Options<TError extends StringTranslationKey> {
  initialName: string;
  initialIcon: IconName;
  initialColor: string;
  maxNameLength: number;
  excludeId?: number;
  validate: (value: string, exists: boolean, maxLength: number) => TError | null;
  duplicateError: TError;
  existsByName: (name: string, excludeId?: number) => Promise<boolean>;
  onSubmit: (data: EntityFormData) => Promise<void>;
}

/** Name/icon/color state, debounced duplicate validation and submit lifecycle for entity forms. */
export function useEntityForm<TError extends StringTranslationKey>({
  initialName,
  initialIcon,
  initialColor,
  maxNameLength,
  excludeId,
  validate,
  duplicateError,
  existsByName,
  onSubmit,
}: Options<TError>) {
  const [name, setName] = useState(() => toSingleLine(initialName));
  const [icon, setIcon] = useState<IconName>(initialIcon);
  const [pickerVisible, setPickerVisible] = useState(false);
  const { selectedColor, customColor, handleColorSelect } = useColorSelection(initialColor);
  const iconColor = selectedColor ?? initialColor;
  // The debounced duplicate check is keyed to the name it ran for, so a result
  // for an older value can never be painted against the current one.
  const [duplicateCheck, setDuplicateCheck] = useState<{ name: string; exists: boolean } | null>(null);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Blocks a second press landing in the same tick before the state update
  // that disables the button has rendered.
  const submittingRef = useRef(false);

  // Required/max validation is derived during render instead of being stored
  // from an effect: otherwise the first keystroke paints the previous value's
  // error (an empty field's "required" hint) for a frame.
  const { trimmed, error, canSubmit, showError } = resolveEntityFormState({
    name,
    maxNameLength,
    validate,
    duplicateCheck,
    duplicateError,
    touched,
    submitting,
  });

  useEffect(() => {
    if (trimmed.length === 0 || trimmed.length > maxNameLength) return;
    let active = true;
    const handle = setTimeout(() => {
      void existsByName(trimmed, excludeId)
        .then(exists => {
          if (!active) return;
          setDuplicateCheck({ name: trimmed, exists });
        })
        .catch(error => {
          if (active) logError(ERROR_SCOPE.checkDuplicate, error);
        });
    }, DEBOUNCE_MS);
    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [trimmed, excludeId, existsByName, maxNameLength]);

  const handleNameChange = useCallback((text: string) => {
    setTouched(true);
    setName(toSingleLine(text));
  }, []);
  const handleNameBlur = useCallback(() => setTouched(true), []);
  const handleIconSelect = useCallback((next: IconName) => setIcon(next), []);
  const openPicker = useCallback(() => setPickerVisible(true), []);
  const closePicker = useCallback(() => setPickerVisible(false), []);

  const submit = async () => {
    if (submittingRef.current) return;
    if (error !== null || trimmed.length === 0) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const exists = await existsByName(trimmed, excludeId);
      if (exists) {
        setDuplicateCheck({ name: trimmed, exists: true });
        setTouched(true);
        return;
      }
      await onSubmit({ name: trimmed, icon: icon ?? initialIcon, color: selectedColor ?? initialColor });
    } catch (failure) {
      logError(ERROR_SCOPE.saveEntity, failure);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return {
    name,
    icon,
    iconColor,
    selectedColor,
    customColor,
    pickerVisible,
    error,
    showError,
    canSubmit,
    handleNameChange,
    handleNameBlur,
    handleIconSelect,
    handleColorSelect,
    openPicker,
    closePicker,
    submit,
  };
}
