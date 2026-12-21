import { Platform } from 'react-native';
import { useKeyboardEventHeight } from './useKeyboardEventHeight';

/**
 * Keyboard overlap height on every platform (0 when hidden). React Native
 * `Modal` windows do not resize with the keyboard on Android or iOS, so modals
 * pad themselves by this value to stay above it.
 */
export function useKeyboardInset(): number {
  const ios = Platform.OS === 'ios';
  return useKeyboardEventHeight(
    ios ? 'keyboardWillShow' : 'keyboardDidShow',
    ios ? 'keyboardWillHide' : 'keyboardDidHide',
  );
}
