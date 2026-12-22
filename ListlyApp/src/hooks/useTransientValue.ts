import { useCallback, useEffect, useRef, useState } from 'react';
import { COPY_FEEDBACK_MS } from '../constants/types';

export interface TransientValue<T> {
  value: T | null;
  /** Replaces the current value and restarts the clear timer. */
  show: (next: T) => void;
  /** Clears immediately and cancels the pending timer. */
  clear: () => void;
}

/** Holds a transient value for `durationMs`, clearing it after the timer elapses. */
export function useTransientValue<T>(durationMs: number = COPY_FEEDBACK_MS): TransientValue<T> {
  const [value, setValue] = useState<T | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const clear = useCallback(() => {
    clearTimer();
    setValue(null);
  }, [clearTimer]);

  const show = useCallback((next: T) => {
    clearTimer();
    setValue(next);
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      setValue(null);
    }, durationMs);
  }, [clearTimer, durationMs]);

  useEffect(() => clearTimer, [clearTimer]);

  return { value, show, clear };
}
