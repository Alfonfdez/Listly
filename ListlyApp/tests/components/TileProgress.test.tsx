import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import { TileProgress } from '../../src/components/TileProgress';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { NBSP } from '../../src/constants/text';
import { darkColors } from '../../src/constants/themes';
import { textWeightStyles } from '../../src/components/textStyles';

function baseProps(overrides: Partial<Parameters<typeof TileProgress>[0]> = {}) {
  return {
    completed: 2,
    total: 5,
    fontSize: 12,
    hidden: false,
    ...overrides,
  };
}

describe('TileProgress', () => {
  beforeEach(() => resetStub());

  it('renders the localized progress label with testID', async () => {
    const view = await render(<TileProgress {...baseProps()} />);
    const progress = view.getByTestId('tile-progress');

    expect(progress).toBeTruthy();
    expect(view.getByText('2/5')).toBeTruthy();
  });

  it('applies secondary color, medium weight, passed font size, right stretch alignment and tabular numerals', async () => {
    const view = await render(<TileProgress {...baseProps({ fontSize: 15 })} />);
    const style = flattenStyle(view.getByTestId('tile-progress').props.style);

    expect(style.color).toBe(darkColors.textSecondary);
    expect(style.fontWeight).toBe(textWeightStyles.medium.fontWeight);
    expect(style.fontSize).toBe(15);
    expect(style.alignSelf).toBe('stretch');
    expect(style.textAlign).toBe('right');
    expect(style.fontVariant).toEqual(['tabular-nums']);
  });

  it('shows visible progress with full opacity and normal accessibility', async () => {
    const view = await render(<TileProgress {...baseProps()} />);
    const progress = view.getByTestId('tile-progress');

    expect(flattenStyle(progress.props.style).opacity).toBe(1);
    expect(progress.props.accessibilityElementsHidden).toBe(false);
    expect(progress.props.importantForAccessibility).toBe('auto');
  });

  it('keeps the slot height with NBSP, zero opacity and hidden accessibility when hidden', async () => {
    const view = await render(<TileProgress {...baseProps({ hidden: true })} />);
    const progress = view.getByTestId('tile-progress', { includeHiddenElements: true });

    expect(view.getByText(NBSP, { includeHiddenElements: true })).toBeTruthy();
    expect(flattenStyle(progress.props.style).opacity).toBe(0);
    expect(progress.props.accessibilityElementsHidden).toBe(true);
    expect(progress.props.importantForAccessibility).toBe('no-hide-descendants');
  });

  it('updates completed/total, font size and hidden state on rerender', async () => {
    const props = baseProps();
    const view = await render(<TileProgress {...props} />);
    expect(view.getByText('2/5')).toBeTruthy();

    await view.rerender(<TileProgress {...props} completed={3} total={7} fontSize={14} hidden />);
    const style = flattenStyle(
      view.getByTestId('tile-progress', { includeHiddenElements: true }).props.style,
    );

    expect(view.queryByText('2/5')).toBeNull();
    expect(view.getByText(NBSP, { includeHiddenElements: true })).toBeTruthy();
    expect(style.fontSize).toBe(14);
    expect(style.opacity).toBe(0);
  });
});
