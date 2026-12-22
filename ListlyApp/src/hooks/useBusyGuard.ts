import { useCallback, useRef, useState } from 'react';

/**
 * Same-tick busy guard with optional UI state. `isBusy`/`setBusy` are exposed
 * for workflows that need to control the lifecycle manually (for example keeping
 * busy true after a successful submit until the parent closes the modal).
 */
export function useBusyGuard() {
  const [busy, setBusyState] = useState(false);
  const busyRef = useRef(false);

  const isBusy = useCallback(() => busyRef.current, []);

  const setBusy = useCallback((next: boolean) => {
    busyRef.current = next;
    setBusyState(next);
  }, []);

  const run = useCallback(async <T>(task: () => Promise<T>): Promise<T | undefined> => {
    if (busyRef.current) return undefined;
    busyRef.current = true;
    setBusyState(true);
    try {
      return await task();
    } finally {
      busyRef.current = false;
      setBusyState(false);
    }
  }, []);

  return { busy, isBusy, setBusy, run };
}
