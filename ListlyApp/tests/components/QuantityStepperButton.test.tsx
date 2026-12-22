import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import QuantityStepperButton from '../../src/components/QuantityStepperButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { HIT_SLOP } from '../../src/components/componentStyles';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof QuantityStepperButton>[0]> = {}) {
  return {
    icon: ICONS.minus,
    accessibilityLabel: 'Decrease quantity',
    disabled: false,
    compact: false,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('QuantityStepperButton', () => {
  beforeEach(() => resetStub());

  it('renders the icon, role and label and calls onPress when enabled', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<QuantityStepperButton {...props} />);
    const button = view.getByLabelText('Decrease quantity');

    expect(button.props.accessibilityRole).toBe('button');
    expect(within(button).getByText(ICONS.minus)).toBeTruthy();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('blocks presses and exposes the disabled state when disabled', async () => {
    const user = userEvent.setup();
    const props = baseProps({ disabled: true });
    const view = await render(<QuantityStepperButton {...props} />);
    const button = view.getByLabelText('Decrease quantity');

    expect(button.props.accessibilityState).toMatchObject({ disabled: true });
    await user.press(button);
    expect(props.onPress).not.toHaveBeenCalled();
  });

  it('uses secondary icon color when disabled and normal text color when enabled', async () => {
    const view = await render(<QuantityStepperButton {...baseProps({ disabled: true })} />);
    const disabledIcon = within(view.getByLabelText('Decrease quantity')).getByText(ICONS.minus);
    expect(disabledIcon.props.color).toBe(darkColors.textSecondary);

    await view.rerender(<QuantityStepperButton {...baseProps({ disabled: false })} />);
    const enabledIcon = within(view.getByLabelText('Decrease quantity')).getByText(ICONS.minus);
    expect(enabledIcon.props.color).toBe(darkColors.text);
  });

  it('uses a 32px square button with the shared hit slop by default', async () => {
    const view = await render(<QuantityStepperButton {...baseProps()} />);
    const button = view.getByLabelText('Decrease quantity');
    const style = flattenStyle(button.props.style);

    expect(style.width).toBe(32);
    expect(style.height).toBe(32);
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(button.props.hitSlop).toEqual(HIT_SLOP);
  });

  it('narrows the compact button to 24px while keeping the height and centering', async () => {
    const view = await render(
      <QuantityStepperButton {...baseProps({ compact: true, icon: ICONS.plus, accessibilityLabel: 'Increase quantity' })} />,
    );
    const button = view.getByLabelText('Increase quantity');
    const style = flattenStyle(button.props.style);

    expect(within(button).getByText(ICONS.plus)).toBeTruthy();
    expect(style.width).toBe(24);
    expect(style.height).toBe(32);
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
  });
});
