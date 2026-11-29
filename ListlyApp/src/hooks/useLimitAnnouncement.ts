import { useEffect, useRef } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Announces a message once when a field reaches its limit. The ref keeps it from
 * repeating on every render while the value stays at the cap.
 */
export function useLimitAnnouncement(atMax: boolean, message: string): void {
  const wasAtMax = useRef(false);

  useEffect(() => {
    if (atMax && !wasAtMax.current) {
      AccessibilityInfo.announceForAccessibility(message);
    }
    wasAtMax.current = atMax;
  }, [atMax, message]);
}
