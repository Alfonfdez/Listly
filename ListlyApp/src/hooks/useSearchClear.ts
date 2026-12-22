import { useCallback, useRef } from 'react';
import type { TextInput } from 'react-native';

/** Clears a search query and keeps focus in its input. */
export function useSearchClear(onChangeText: (text: string) => void) {
  const inputRef = useRef<TextInput>(null);
  const handleClear = useCallback(() => {
    onChangeText('');
    inputRef.current?.focus();
  }, [onChangeText]);

  return { inputRef, handleClear };
}
