import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import ColorSwatchButton from '../../src/components/ColorSwatchButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { contrastInk } from '../../src/utils/color';

const COLOR = '#22D3EE';

function baseProps(overrides: Partial<Parameters<typeof ColorSwatchButton>[0]> = {}) {
  return {
    color: COLOR,
    selected: false,
    accessibilityLabel: 'Cyan',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('ColorSwatchButton', () => {
  beforeEach(() => resetStub());

  it('renders an unselected circle with color, role/label, transparent border and onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ColorSwatchButton {...props} />);
    const button = view.getByLabelText('Cyan');
    const style = flattenStyle(button.props.style);

    expect(button.props.accessibilityRole).toBe('button');
    expect(button.props.accessibilityState).toEqual({ selected: false });
    expect(style.backgroundColor).toBe(COLOR);
    expect(style.borderWidth).toBe(2);
    expect(style.borderColor).toBe('transparent');
    expect(within(button).queryByText(ICONS.checkmark)).toBeNull();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('shows the selected border and contrast checkmark when selected', async () => {
    const view = await render(<ColorSwatchButton {...baseProps({ selected: true })} />);
    const button = view.getByLabelText('Cyan');
    const style = flattenStyle(button.props.style);
    const check = within(button).getByText(ICONS.checkmark);

    expect(button.props.accessibilityState).toEqual({ selected: true });
    expect(style.borderWidth).toBe(3);
    expect(style.borderColor).toBe(darkColors.text);
    expect(check.props.size).toBe(ICON_SIZES.xxs);
    expect(check.props.color).toBe(contrastInk(COLOR));
  });

  it('uses the 36px circular centered geometry', async () => {
    const view = await render(<ColorSwatchButton {...baseProps()} />);
    const style = flattenStyle(view.getByLabelText('Cyan').props.style);

    expect(style.width).toBe(36);
    expect(style.height).toBe(36);
    expect(style.borderRadius).toBe(18);
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
  });

  it('updates color and selected state on rerender', async () => {
    const props = baseProps();
    const view = await render(<ColorSwatchButton {...props} />);

    await view.rerender(
      <ColorSwatchButton {...props} color="#F97316" selected />,
    );
    const selected = view.getByLabelText('Cyan');
    expect(flattenStyle(selected.props.style).backgroundColor).toBe('#F97316');
    expect(within(selected).getByText(ICONS.checkmark)).toBeTruthy();

    await view.rerender(
      <ColorSwatchButton {...props} color="#F97316" selected={false} />,
    );
    const unselected = view.getByLabelText('Cyan');
    expect(flattenStyle(unselected.props.style).borderWidth).toBe(2);
    expect(within(unselected).queryByText(ICONS.checkmark)).toBeNull();
  });

  it('updates accessibility label and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <ColorSwatchButton {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <ColorSwatchButton
        color="#10B981"
        selected
        accessibilityLabel="Green"
        onPress={secondPress}
      />,
    );
    const button = view.getByLabelText('Green');

    expect(view.queryByLabelText('Cyan')).toBeNull();
    expect(button.props.accessibilityState).toEqual({ selected: true });
    await user.press(button);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
