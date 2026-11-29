import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react-native';
import { Dimensions, Text } from 'react-native';
import { flattenStyle } from '../helpers/style';
import ModalShell from '../../src/components/ModalShell';

const keyboard = vi.hoisted(() => ({ value: 0 }));
vi.mock('../../src/hooks/useKeyboardInset', () => ({
  useKeyboardInset: () => keyboard.value,
}));

// Model an edge-to-edge Android device with a 24px navigation bar.
vi.mock('../../src/utils/platform', () => ({
  isAndroid: true,
  isWeb: false,
  isNative: true,
  isAndroidPlatform: () => true,
}));

vi.mock('react-native-safe-area-context', async importOriginal => {
  const actual = await importOriginal<typeof import('react-native-safe-area-context')>();
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 0, bottom: 24, left: 0, right: 0 }),
  };
});

async function renderShell() {
  return render(
    <ModalShell visible onClose={() => {}}>
      <Text>Body</Text>
    </ModalShell>,
  );
}

describe('ModalShell', () => {
  beforeEach(() => {
    keyboard.value = 0;
  });

  it('centers the card with the default overlay padding when the keyboard is closed', async () => {
    const view = await renderShell();
    const overlay = flattenStyle(view.getByTestId('modal-overlay').props.style);
    expect(overlay.paddingBottom).toBe(32);
  });

  it('lifts the card above the keyboard plus the navigation bar and clamps its height', async () => {
    keyboard.value = 300;
    const view = await renderShell();

    const overlay = flattenStyle(view.getByTestId('modal-overlay').props.style);
    expect(overlay.paddingBottom).toBe(32 + 300 + 24);

    const card = flattenStyle(view.getByTestId('modal-card').props.style);
    const { height } = Dimensions.get('window');
    expect(card.maxHeight).toBe(Math.min(Math.round(height * 0.7), height - 300 - 24 - 64));
  });
});
