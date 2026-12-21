import { useEffect, useState } from 'react';
import { Keyboard, type KeyboardEvent } from 'react-native';

export type KeyboardShowEvent = 'keyboardWillShow' | 'keyboardDidShow';
export type KeyboardHideEvent = 'keyboardWillHide' | 'keyboardDidHide';

/** Tracks the keyboard height from the given show/hide events. */
export function useKeyboardEventHeight(
  showEvent: KeyboardShowEvent,
  hideEvent: KeyboardHideEvent,
  enabled = true,
): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;

    const onShow = (event: KeyboardEvent) => setHeight(event.endCoordinates.height);
    const onHide = () => setHeight(0);

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [enabled, showEvent, hideEvent]);

  return enabled ? height : 0;
}
