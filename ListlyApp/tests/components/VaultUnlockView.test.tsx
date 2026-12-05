import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, userEvent } from '@testing-library/react-native';
import VaultUnlockView from '../../src/components/VaultUnlockView';
import { resetStub } from '../helpers/configStub';

async function renderView(overrides: Partial<React.ComponentProps<typeof VaultUnlockView>> = {}) {
  const onUnlock = vi.fn(async () => {});
  const onRemoveLock = vi.fn(async () => {});
  const view = await render(
    <VaultUnlockView
      wrongPassphrase={false}
      onUnlock={onUnlock}
      onRemoveLock={onRemoveLock}
      {...overrides}
    />,
  );
  return { view, onUnlock, onRemoveLock };
}

describe('VaultUnlockView', () => {
  beforeEach(() => resetStub());

  it('disables Unlock and Remove lock while the passphrase is empty', async () => {
    const { view, onUnlock, onRemoveLock } = await renderView();
    const unlock = view.getByLabelText('Unlock');
    const remove = view.getByLabelText('Remove lock');

    expect(unlock.props.accessibilityState?.disabled).toBe(true);
    expect(remove.props.accessibilityState?.disabled).toBe(true);

    fireEvent.press(unlock);
    fireEvent.press(remove);
    expect(onUnlock).not.toHaveBeenCalled();
    expect(onRemoveLock).not.toHaveBeenCalled();
  });

  it('enables both actions once a passphrase is typed', async () => {
    const user = userEvent.setup();
    const { view, onUnlock, onRemoveLock } = await renderView();

    await user.type(view.getByLabelText('Passphrase'), 'listly');

    const unlock = view.getByLabelText('Unlock');
    const remove = view.getByLabelText('Remove lock');
    expect(unlock.props.accessibilityState?.disabled).toBe(false);
    expect(remove.props.accessibilityState?.disabled).toBe(false);

    await user.press(unlock);
    expect(onUnlock).toHaveBeenCalledWith('listly');
    await user.press(remove);
    expect(onRemoveLock).toHaveBeenCalledWith('listly');
  });

  it('shows the wrong-passphrase error', async () => {
    const { view } = await renderView({ wrongPassphrase: true });
    expect(view.getByText('Wrong passphrase')).toBeTruthy();
  });
});
