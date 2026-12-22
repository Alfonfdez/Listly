import { useKeyboardEventHeight } from './useKeyboardEventHeight';
import { isIOS } from '../utils/platform';

/**
 * Keyboard overlap height on every platform (0 when hidden). React Native
 * `Modal` windows do not resize with the keyboard on Android or iOS, so modals
 * pad themselves by this value to stay above it.
 */
export function useKeyboardInset(): number {
  return useKeyboardEventHeight(
    isIOS ? 'keyboardWillShow' : 'keyboardDidShow',
    isIOS ? 'keyboardWillHide' : 'keyboardDidHide',
  );
}
