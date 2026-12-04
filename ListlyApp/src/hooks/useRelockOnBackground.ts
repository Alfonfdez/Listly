import { useEffect } from 'react';
import { AppState } from 'react-native';

/**
 * Relocks an unlocked vault when the app goes to the background. `inactive`
 * is ignored on purpose: it also fires for the iOS control centre, the
 * notification shade and permission prompts, where locking would be hostile.
 */
export function useRelockOnBackground(unlocked: boolean, relock: () => void): void {
  useEffect(() => {
    if (!unlocked) return;
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background') relock();
    });
    return () => subscription.remove();
  }, [unlocked, relock]);
}
