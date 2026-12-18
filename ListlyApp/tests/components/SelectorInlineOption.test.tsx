import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, userEvent, within } from '@testing-library/react-native';
import SelectorInlineOption from '../../src/components/settings/SelectorInlineOption';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import {
  ALPHA_SELECTED,
  BUTTON_BORDER_RADIUS,
} from '../../src/components/componentStyles';
import { darkColors } from '../../src/constants/themes';
import { withAlpha } from '../../src/utils/color';

function baseProps(overrides: Partial<Parameters<typeof SelectorInlineOption>[0]> = {}) {
  return {
    label: 'Small',
    selected: false,
    stacked: false,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('SelectorInlineOption', () => {
  beforeEach(() => resetStub());

  it('renders the label, button role and selected state and calls onPress without an icon wrapper', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<SelectorInlineOption {...props} />);
    const button = view.getByLabelText('Small');

    expect(button.props.accessibilityRole).toBe('button');
    expect(button.props.accessibilityState).toEqual({ selected: false });
    expect(within(button).getByText('Small')).toBeTruthy();
    expect(button.children).toHaveLength(1);
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('applies selected and unselected border, text and background colors', async () => {
    const props = baseProps();
    const view = await render(<SelectorInlineOption {...props} selected />);
    const selectedStyle = flattenStyle(view.getByLabelText('Small').props.style);

    expect(selectedStyle.borderColor).toBe(darkColors.primary);
    expect(selectedStyle.backgroundColor).toBe(
      withAlpha(darkColors.primary, ALPHA_SELECTED),
    );
    expect(flattenStyle(within(view.getByLabelText('Small')).getByText('Small').props.style).color).toBe(
      darkColors.primary,
    );

    await view.rerender(<SelectorInlineOption {...props} selected={false} />);
    const unselected = view.getByLabelText('Small');
    const unselectedStyle = flattenStyle(unselected.props.style);
    expect(unselectedStyle.borderColor).toBe(darkColors.border);
    expect(unselectedStyle.backgroundColor).toBe('transparent');
    expect(flattenStyle(within(unselected).getByText('Small').props.style).color).toBe(darkColors.text);
  });

  it('uses the inline option geometry by default', async () => {
    const view = await render(<SelectorInlineOption {...baseProps()} />);
    const style = flattenStyle(view.getByLabelText('Small').props.style);

    expect(style.flex).toBe(1);
    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(style.gap).toBe(6);
    expect(style.paddingVertical).toBe(10);
    expect(style.paddingHorizontal).toBe(8);
    expect(style.borderWidth).toBe(1);
    expect(style.borderRadius).toBe(BUTTON_BORDER_RADIUS);
  });

  it('stacks full width and renders an optional icon inside the 20px wrapper', async () => {
    const view = await render(
      <SelectorInlineOption
        {...baseProps({ stacked: true, icon: <Text>icon</Text> })}
      />,
    );
    const button = view.getByLabelText('Small');
    const style = flattenStyle(button.props.style);
    const icon = within(button).getByText('icon');
    const iconStyle = flattenStyle(icon.parent?.props.style);

    expect(style.flex).toBe(0);
    expect(style.alignSelf).toBe('stretch');
    expect(iconStyle.height).toBe(20);
    expect(iconStyle.justifyContent).toBe('center');
    expect(iconStyle.alignItems).toBe('center');
  });

  it('updates label, selected state, stacked layout and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPress = vi.fn();
    const secondPress = vi.fn();
    const view = await render(
      <SelectorInlineOption {...baseProps({ onPress: firstPress })} />,
    );

    await view.rerender(
      <SelectorInlineOption
        label="Large"
        selected
        stacked
        onPress={secondPress}
      />,
    );
    const button = view.getByLabelText('Large');
    const style = flattenStyle(button.props.style);

    expect(within(button).getByText('Large')).toBeTruthy();
    expect(within(button).queryByText('Small')).toBeNull();
    expect(button.props.accessibilityState).toEqual({ selected: true });
    expect(style.flex).toBe(0);
    expect(style.alignSelf).toBe('stretch');
    await user.press(button);
    expect(firstPress).not.toHaveBeenCalled();
    expect(secondPress).toHaveBeenCalledTimes(1);
  });
});
