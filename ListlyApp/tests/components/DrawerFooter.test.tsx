import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import DrawerFooter from '../../src/components/DrawerFooter';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';

const insets = vi.hoisted(() => ({ bottom: 0 }));

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: insets.bottom, left: 0 }),
}));

describe('DrawerFooter', () => {
  beforeEach(() => {
    resetStub();
    insets.bottom = 0;
  });

  it('renders the version with the previous spacing when there is no inset', async () => {
    const view = await render(<DrawerFooter version="1.3.0" />);
    const style = flattenStyle(view.getByTestId('drawer-version').props.style);

    expect(view.getByText('v1.3.0')).toBeTruthy();
    expect(style.textAlign).toBe('right');
    expect(style.paddingTop).toBe(12);
    expect(style.paddingRight).toBe(16);
    expect(style.paddingBottom).toBe(12);
  });

  it('reserves the bottom safe-area inset above the system bar', async () => {
    insets.bottom = 24;
    const view = await render(<DrawerFooter version="1.3.0" />);
    const style = flattenStyle(view.getByTestId('drawer-version').props.style);

    expect(style.paddingBottom).toBe(36);
    expect(style.paddingTop).toBe(12);
  });
});
