import { isAndroidPlatform } from '../utils/platform';
import { useKeyboardEventHeight } from './useKeyboardEventHeight';

export function useKeyboardHeight(): number {
  return useKeyboardEventHeight('keyboardDidShow', 'keyboardDidHide', isAndroidPlatform());
}
