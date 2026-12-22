import { Dimensions } from 'react-native';

const DEFAULT_WINDOW = Dimensions.get('window');
const DEFAULT_SCREEN = Dimensions.get('screen');

/** Overrides the OS font scale for a component test. */
export function setFontScale(fontScale: number): void {
  Dimensions.set({
    window: { ...DEFAULT_WINDOW, fontScale },
    screen: { ...DEFAULT_SCREEN, fontScale },
  });
}

/** Restores the dimensions captured when the helper loaded. */
export function resetFontScale(): void {
  Dimensions.set({ window: DEFAULT_WINDOW, screen: DEFAULT_SCREEN });
}
