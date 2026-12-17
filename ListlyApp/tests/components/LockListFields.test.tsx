import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import LockListFields from '../../src/components/LockListFields';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { VAULT_MODES } from '../../src/constants/types';
import { ICONS } from '../../src/constants/icons';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof LockListFields>[0]> = {}) {
  return {
    mode: VAULT_MODES.lock,
    current: '',
    onCurrentChange: vi.fn(),
    passphrase: 'secret1',
    onPassphraseChange: vi.fn(),
    confirmValue: 'secret1',
    onConfirmChange: vi.fn(),
    acknowledged: true,
    onToggleAcknowledged: vi.fn(),
    error: null as string | null,
    ...overrides,
  };
}

describe('LockListFields', () => {
  beforeEach(() => resetStub());

  it('renders passphrase and confirm fields in lock mode and forwards changes', async () => {
    const props = baseProps();
    const view = await render(<LockListFields {...props} />);

    expect(view.queryByLabelText(en.vault_current_passphrase_label)).toBeNull();
    const passphrase = view.getByLabelText(en.vault_passphrase_label);
    const confirm = view.getByLabelText(en.vault_passphrase_confirm);
    expect(passphrase.props.placeholder).toBe(en.vault_passphrase_hint);
    expect(passphrase.props.secureTextEntry).toBe(true);
    expect(confirm.props.secureTextEntry).toBe(true);

    passphrase.props.onChangeText('new1');
    confirm.props.onChangeText('new2');
    expect(props.onPassphraseChange).toHaveBeenCalledWith('new1');
    expect(props.onConfirmChange).toHaveBeenCalledWith('new2');
  });

  it('renders the current passphrase field in change mode', async () => {
    const props = baseProps({ mode: VAULT_MODES.change });
    const view = await render(<LockListFields {...props} />);
    const current = view.getByLabelText(en.vault_current_passphrase_label);

    expect(current.props.value).toBe('');
    expect(current.props.secureTextEntry).toBe(true);
    current.props.onChangeText('old');
    expect(props.onCurrentChange).toHaveBeenCalledWith('old');
  });

  it('toggles acknowledgement state and icon', async () => {
    const user = userEvent.setup();
    const checked = baseProps({ acknowledged: true });
    const view = await render(<LockListFields {...checked} />);
    const row = view.getByLabelText(en.vault_unrecoverable_warning);
    expect(row.props.accessibilityState).toEqual({ checked: true });
    expect(within(row).getByText(ICONS.checkboxFilled)).toBeTruthy();
    await user.press(row);
    expect(checked.onToggleAcknowledged).toHaveBeenCalledTimes(1);

    await view.rerender(<LockListFields {...checked} acknowledged={false} />);
    const unchecked = view.getByLabelText(en.vault_unrecoverable_warning);
    expect(unchecked.props.accessibilityState).toEqual({ checked: false });
    expect(within(unchecked).getByText(ICONS.squareOutline)).toBeTruthy();
  });

  it('maps matching errors to the corresponding invalid field borders', async () => {
    const view = await render(
      <LockListFields
        {...baseProps({ mode: VAULT_MODES.change, error: en.vault_wrong_current })}
      />,
    );
    expect(flattenStyle(view.getByLabelText(en.vault_current_passphrase_label).props.style).borderColor)
      .toBe(darkColors.red);

    await view.rerender(
      <LockListFields {...baseProps({ error: en.vault_passphrase_too_short })} />,
    );
    expect(flattenStyle(view.getByLabelText(en.vault_passphrase_label).props.style).borderColor)
      .toBe(darkColors.red);
    expect(flattenStyle(view.getByLabelText(en.vault_passphrase_confirm).props.style).borderColor)
      .toBe(darkColors.border);

    await view.rerender(
      <LockListFields {...baseProps({ error: en.vault_passphrase_mismatch })} />,
    );
    expect(flattenStyle(view.getByLabelText(en.vault_passphrase_confirm).props.style).borderColor)
      .toBe(darkColors.red);
  });

  it('shows the passed error message and hides it when null', async () => {
    const view = await render(
      <LockListFields {...baseProps({ error: en.vault_warning_required })} />,
    );
    expect(view.getByText(en.vault_warning_required)).toBeTruthy();

    await view.rerender(<LockListFields {...baseProps({ error: null })} />);
    expect(view.queryByText(en.vault_warning_required)).toBeNull();
  });
});
