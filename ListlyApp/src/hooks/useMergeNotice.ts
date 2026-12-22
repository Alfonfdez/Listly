import { useEffect } from 'react';
import { MERGE_NOTICE } from '../constants/types';
import { useTransientValue } from './useTransientValue';

// Shows the transient "Merged into <target>" notice when a list screen is
// reached right after a merge (via the `notice` route param).
export function useMergeNotice(notice: string | undefined): boolean {
  const { value, show } = useTransientValue<true>();

  useEffect(() => {
    if (notice === MERGE_NOTICE) show(true);
  }, [notice, show]);

  return value === true;
}
