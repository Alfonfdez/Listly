import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import AddItemSubmitButton from '../../src/components/AddItemSubmitButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import {
  BUTTON_BORDER_RADIUS,
  DISABLED_OPACITY,
} from '../../src/components/componentStyles';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof AddItemSubmitButton>[0]> = {}) {
  return {
    label: 'Add',
    accessibilityLabel: 'Add',
    disabled: false,
    height: 40,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('AddItemSubmitButton', () => {
  beforeEach(() => resetStub());

  it('renders the plus icon and label with button role/label and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<AddItemSubmitButton {...props} />);
    const button = view.getByLabelText('Add');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.plus)).toBeTruthy();
    expect(within(button).getByText('Add')).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('blocks presses and applies disabled state and opacity when disabled', async () => {
    const user = userEvent.setup();
    const props = baseProps({ disabled: true });
    const view = await render(<AddItemSubmitButton {...props} />);
    const button = view.getByLabelText('Add');

    expect(button.props.accessibilityState).toEqual({ disabled: true });
    expect(flattenStyle(button.props.style).opacity).toBe(DISABLED_OPACITY);
    await user.press(button);
    expect(props.onPress).not.toHaveBeenCalled();
  });

  it('applies the primary fill, height and filled-button geometry', async () => {
    const view = await render(<AddItemSubmitButton {...baseProps({ height: 52 })} />);
    const style = flattenStyle(view.getByLabelText('Add').props.style);

    expect(style.backgroundColor).toBe(darkColors.primary);
    expect(style.height).toBe(52);
    expect(style.flexDirection).toBe('row');
    expect(style.justifyContent).toBe('center');
    expect(style.alignItems).toBe('center');
    expect(style.gap).toBe(4);
    expect(style.borderRadius).toBe(BUTTON_BORDER_RADIUS);
    expect(style.paddingHorizontal).toBe(14);
  });

  it('uses background-colored icon/label with semibold control text and medium icon', async () => {
    const view = await render(<AddItemSubmitButton {...baseProps()} />);
    const button = view.getByLabelText('Add');
    const icon = within(button).getByText(ICONS.plus);
    const labelStyle = flattenStyle(within(button).getByText('Add').props.style);

    expect(icon.props.size).toBe(ICON_SIZES.md);
    expect(icon.props.color).toBe(darkColors.background);
    expect(labelStyle.color).toBe(darkColors.background);
    expect(labelStyle.fontWeight).toBe(FONT_WEIGHT.semibold);
    expect(typeof labelStyle.fontSize).toBe('number');
  });

  it('updates label, height, disabled state and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <AddItemSubmitButton {...baseProps({ disabled: true, onPress: firstPress })} />,
    );

    await view.rerender(
      <AddItemSubmitButton
        label="Adding"
        accessibilityLabel="Adding"
        disabled={false}
        height={56}
        onPress={secondPress}
      />,
    );
    const button = view.getByLabelText('Adding');
    const style = flattenStyle(button.props.style);

    expect(within(button).getByText('Adding')).toBeTruthy();
    expect(button.props.accessibilityState).toEqual({ disabled: false });
    expect(style.height).toBe(56);
    expect(style.opacity).toBeUndefined();
    await user.press(button);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
