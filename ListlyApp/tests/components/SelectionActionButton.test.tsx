import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import SelectionActionButton from '../../src/components/SelectionActionButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { ICONS } from '../../src/constants/icons';

function baseProps(overrides: Partial<Parameters<typeof SelectionActionButton>[0]> = {}) {
  return {
    label: 'Delete',
    accessibilityLabel: 'Delete selection',
    icon: ICONS.delete,
    iconColor: darkColors.background,
    textColor: darkColors.background,
    borderColor: darkColors.red,
    backgroundColor: darkColors.red,
    disabled: false,
    style: undefined,
    onPress: vi.fn(),
    onLayout: undefined,
    ...overrides,
  };
}

describe('SelectionActionButton', () => {
  beforeEach(() => resetStub());

  it('renders label/icon/accessibility and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<SelectionActionButton {...props} />);
    const button = view.getByLabelText('Delete selection');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText('Delete')).toBeTruthy();
    expect(within(button).getByText(ICONS.delete)).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('blocks presses when disabled and exposes disabled accessibility state', async () => {
    const user = userEvent.setup();
    const props = baseProps({ disabled: true });
    const view = await render(<SelectionActionButton {...props} />);
    const button = view.getByLabelText('Delete selection');

    expect(button.props.accessibilityState).toEqual({ disabled: true });
    await user.press(button);
    expect(props.onPress).not.toHaveBeenCalled();
  });

  it('applies icon/text colors and border/background values', async () => {
    const view = await render(<SelectionActionButton {...baseProps()} />);
    const button = view.getByLabelText('Delete selection');
    const style = flattenStyle(button.props.style);
    const icon = within(button).getByText(ICONS.delete);
    const text = within(button).getByText('Delete');

    expect(style.backgroundColor).toBe(darkColors.red);
    expect(style.borderColor).toBe(darkColors.red);
    expect(icon.props.color).toBe(darkColors.background);
    expect(flattenStyle(text.props.style).color).toBe(darkColors.background);

    await view.rerender(
      <SelectionActionButton {...baseProps({ backgroundColor: undefined, borderColor: darkColors.border, textColor: darkColors.text })} />,
    );
    const plainStyle = flattenStyle(view.getByLabelText('Delete selection').props.style);
    expect(plainStyle.backgroundColor).toBeUndefined();
    expect(plainStyle.borderColor).toBe(darkColors.border);
  });

  it('merges custom style with the base button style', async () => {
    const view = await render(
      <SelectionActionButton {...baseProps({ style: { flex: 1 } })} />,
    );
    const style = flattenStyle(view.getByLabelText('Delete selection').props.style);

    expect(style.flex).toBe(1);
    expect(style.flexDirection).toBe('row');
    expect(style.borderWidth).toBe(1);
  });

  it('forwards onLayout events', async () => {
    const onLayout = vi.fn();
    const view = await render(<SelectionActionButton {...baseProps({ onLayout })} />);
    const button = view.getByLabelText('Delete selection');

    button.props.onLayout({ nativeEvent: { layout: { width: 120, height: 40 } } });
    expect(onLayout).toHaveBeenCalledWith({ nativeEvent: { layout: { width: 120, height: 40 } } });
  });
});
