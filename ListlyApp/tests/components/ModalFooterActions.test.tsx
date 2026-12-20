import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import ModalFooterActions from '../../src/components/ModalFooterActions';
import type { ModalFooterState } from '../../src/utils/modalFooter';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { DISABLED_OPACITY } from '../../src/components/componentStyles';
import { darkColors } from '../../src/constants/themes';

function footerState(overrides: Partial<ModalFooterState> = {}): ModalFooterState {
  return {
    secondary: 'cancel',
    showConfirm: true,
    confirmInactive: false,
    confirmBg: 'primary',
    confirmFg: 'background',
    ...overrides,
  };
}

function baseProps(
  overrides: Partial<Parameters<typeof ModalFooterActions>[0]> = {},
): Parameters<typeof ModalFooterActions>[0] {
  return {
    footer: footerState(),
    stacked: false,
    cancelLabel: 'Cancel',
    onCancel: vi.fn(),
    cancelDisabled: false,
    confirmLabel: 'Save',
    onConfirm: vi.fn(),
    confirmLoading: false,
    ...overrides,
  };
}

describe('ModalFooterActions', () => {
  beforeEach(() => resetStub());

  it('renders the close button and hides confirm when showConfirm is false', async () => {
    const user = userEvent.setup();
    const props = baseProps({
      footer: footerState({ secondary: 'close', showConfirm: false }),
      closeLabel: 'Close',
      onClose: vi.fn(),
      confirmLabel: 'Save',
    });
    const view = await render(<ModalFooterActions {...props} />);
    const button = view.getByLabelText('Close');

    expect(button.props.accessibilityRole).toBe('button');
    expect(view.queryByLabelText('Save')).toBeNull();
    await user.press(button);
    expect(props.onClose).toHaveBeenCalledTimes(1);
    expect(props.onCancel).not.toHaveBeenCalled();
  });

  it('blocks disabled cancel presses and exposes the disabled state and opacity', async () => {
    const user = userEvent.setup();
    const props = baseProps({
      footer: footerState({ showConfirm: false }),
      cancelDisabled: true,
    });
    const view = await render(<ModalFooterActions {...props} />);
    const button = view.getByLabelText('Cancel');

    expect(button.props.accessibilityState).toEqual({ disabled: true });
    expect(flattenStyle(button.props.style).opacity).toBe(DISABLED_OPACITY);
    await user.press(button);
    expect(props.onCancel).not.toHaveBeenCalled();
  });

  it('renders primary confirm, forwards presses and shows loading/busy state', async () => {
    const user = userEvent.setup();
    const props = baseProps({ footer: footerState({ secondary: null }) });
    const view = await render(<ModalFooterActions {...props} />);
    const button = view.getByLabelText('Save');

    expect(flattenStyle(button.props.style).backgroundColor).toBe(darkColors.primary);
    expect(flattenStyle(within(button).getByText('Save').props.style).color).toBe(darkColors.background);
    expect(view.queryByTestId('modal-footer-spinner')).toBeNull();
    await user.press(button);
    expect(props.onConfirm).toHaveBeenCalledTimes(1);

    const loading = baseProps({
      footer: footerState({
        secondary: null,
        confirmInactive: true,
        confirmBg: 'surface',
        confirmFg: 'textSecondary',
      }),
      confirmLoading: true,
    });
    const loadingView = await render(<ModalFooterActions {...loading} />);
    const loadingButton = loadingView.getByLabelText('Save');
    const spinner = loadingView.getByTestId('modal-footer-spinner');

    expect(spinner.props.color).toBe(darkColors.textSecondary);
    expect(loadingButton.props.accessibilityState).toEqual({ disabled: true, busy: true });
    expect(flattenStyle(loadingButton.props.style).backgroundColor).toBe(darkColors.surface);
    expect(flattenStyle(within(loadingButton).getByText('Save').props.style).color).toBe(darkColors.textSecondary);
    await user.press(loadingButton);
    expect(loading.onConfirm).not.toHaveBeenCalled();
  });

  it('maps danger/surface confirm colors and omits missing buttons', async () => {
    const danger = await render(
      <ModalFooterActions
        {...baseProps({
          footer: footerState({ secondary: null, confirmBg: 'danger' }),
          confirmLabel: 'Delete',
        })}
      />,
    );
    const dangerButton = danger.getByLabelText('Delete');
    expect(flattenStyle(dangerButton.props.style).backgroundColor).toBe(darkColors.red);
    expect(flattenStyle(within(dangerButton).getByText('Delete').props.style).color).toBe(darkColors.background);

    const hidden = await render(
      <ModalFooterActions
        {...baseProps({
          footer: footerState({ secondary: null, showConfirm: false }),
        })}
      />,
    );
    expect(hidden.queryByLabelText('Cancel')).toBeNull();
    expect(hidden.queryByLabelText('Save')).toBeNull();
  });

  it('updates buttons, stacked layout and callbacks on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps({
      footer: footerState({ secondary: 'close', showConfirm: false }),
      closeLabel: 'Close',
      onClose: vi.fn(),
    });
    const view = await render(<ModalFooterActions {...first} />);
    expect(view.getByLabelText('Close')).toBeTruthy();

    const second = baseProps({
      footer: footerState({ secondary: 'cancel', showConfirm: true }),
      stacked: true,
      onCancel: vi.fn(),
      onConfirm: vi.fn(),
    });
    await view.rerender(<ModalFooterActions {...second} />);
    expect(view.queryByLabelText('Close')).toBeNull();
    const cancel = view.getByLabelText('Cancel');
    const confirm = view.getByLabelText('Save');
    expect(flattenStyle(cancel.props.style).flex).toBe(0);
    expect(flattenStyle(cancel.props.style).alignSelf).toBe('stretch');
    expect(flattenStyle(confirm.props.style).flex).toBe(0);

    await user.press(cancel);
    await user.press(confirm);
    expect(first.onClose).not.toHaveBeenCalled();
    expect(second.onCancel).toHaveBeenCalledTimes(1);
    expect(second.onConfirm).toHaveBeenCalledTimes(1);
  });
});
