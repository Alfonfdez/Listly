import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import ModalFooterButton from '../../src/components/ModalFooterButton';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { DISABLED_OPACITY } from '../../src/components/componentStyles';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof ModalFooterButton>[0]> = {}) {
  return {
    label: 'Cancel',
    onPress: vi.fn(),
    stacked: false,
    variant: 'neutral' as const,
    ...overrides,
  };
}

describe('ModalFooterButton', () => {
  beforeEach(() => resetStub());

  it('renders a neutral button with label, role and neutral surface and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ModalFooterButton {...props} />);
    const button = view.getByLabelText('Cancel');
    const style = flattenStyle(button.props.style);

    expect(button.props.accessibilityRole).toBe('button');
    expect(style.backgroundColor).toBe(darkColors.background);
    expect(style.borderColor).toBe(darkColors.border);
    expect(flattenStyle(within(button).getByText('Cancel').props.style).color).toBe(darkColors.text);
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('blocks disabled neutral presses and applies the disabled state and opacity', async () => {
    const user = userEvent.setup();
    const props = baseProps({
      disabled: true,
      dimWhenDisabled: true,
      accessibilityState: { disabled: true },
    });
    const view = await render(<ModalFooterButton {...props} />);
    const button = view.getByLabelText('Cancel');

    expect(button.props.accessibilityState).toEqual({ disabled: true });
    expect(flattenStyle(button.props.style).opacity).toBe(DISABLED_OPACITY);
    await user.press(button);
    expect(props.onPress).not.toHaveBeenCalled();
  });

  it('renders the filled confirm button with the given colors and calls onPress', async () => {
    const user = userEvent.setup();
    const props = baseProps({
      label: 'Save',
      variant: 'confirm',
      backgroundColor: darkColors.red,
      textColor: darkColors.background,
    });
    const view = await render(<ModalFooterButton {...props} />);
    const button = view.getByLabelText('Save');

    expect(flattenStyle(button.props.style).backgroundColor).toBe(darkColors.red);
    expect(flattenStyle(within(button).getByText('Save').props.style).color).toBe(darkColors.background);
    expect(view.queryByTestId('modal-footer-spinner')).toBeNull();
    await user.press(button);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('shows the spinner and busy state while a disabled confirm is loading', async () => {
    const user = userEvent.setup();
    const props = baseProps({
      label: 'Save',
      variant: 'confirm',
      disabled: true,
      loading: true,
      backgroundColor: darkColors.surface,
      textColor: darkColors.textSecondary,
      accessibilityState: { disabled: true, busy: true },
    });
    const view = await render(<ModalFooterButton {...props} />);
    const button = view.getByLabelText('Save');
    const spinner = view.getByTestId('modal-footer-spinner');

    expect(spinner.props.color).toBe(darkColors.textSecondary);
    expect(button.props.accessibilityState).toEqual({ disabled: true, busy: true });
    expect(flattenStyle(within(button).getByText('Save').props.style).color).toBe(darkColors.textSecondary);
    await user.press(button);
    expect(props.onPress).not.toHaveBeenCalled();
  });

  it('applies full-width stacked styles while preserving variant colors', async () => {
    const props = baseProps();
    const view = await render(<ModalFooterButton {...props} stacked />);
    const neutralStyle = flattenStyle(view.getByLabelText('Cancel').props.style);

    expect(neutralStyle.flex).toBe(0);
    expect(neutralStyle.alignSelf).toBe('stretch');
    expect(neutralStyle.backgroundColor).toBe(darkColors.background);

    await view.rerender(
      <ModalFooterButton
        {...baseProps({
          label: 'Save',
          variant: 'confirm',
          backgroundColor: darkColors.primary,
          textColor: darkColors.background,
        })}
        stacked
      />,
    );
    const confirmButton = view.getByLabelText('Save');
    const confirmStyle = flattenStyle(confirmButton.props.style);
    expect(confirmStyle.flex).toBe(0);
    expect(confirmStyle.alignSelf).toBe('stretch');
    expect(confirmStyle.backgroundColor).toBe(darkColors.primary);
    expect(flattenStyle(within(confirmButton).getByText('Save').props.style).color).toBe(darkColors.background);
  });
});
