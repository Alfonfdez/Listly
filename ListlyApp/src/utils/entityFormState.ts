export interface EntityFormDerivedState<TError extends string> {
  trimmed: string;
  error: TError | null;
  canSubmit: boolean;
  showError: boolean;
}

/** Derived validation and submit state for the shared entity form. */
export function resolveEntityFormState<TError extends string>({
  name,
  maxNameLength,
  validate,
  duplicateCheck,
  duplicateError,
  touched,
  submitting,
}: {
  name: string;
  maxNameLength: number;
  validate: (value: string, exists: boolean, maxLength: number) => TError | null;
  duplicateCheck: { name: string; exists: boolean } | null;
  duplicateError: TError;
  touched: boolean;
  submitting: boolean;
}): EntityFormDerivedState<TError> {
  const trimmed = name.trim();
  const baseError = validate(trimmed, false, maxNameLength);
  const duplicate = duplicateCheck !== null
    && duplicateCheck.name === trimmed
    && duplicateCheck.exists;
  const error = baseError ?? (duplicate ? duplicateError : null);
  const canSubmit = error === null && trimmed.length > 0 && !submitting;
  const showError = touched && error !== null;
  return { trimmed, error, canSubmit, showError };
}
