import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, userEvent } from '@testing-library/react-native';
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

  it('enables Unlock and opens the Remove lock confirmation once a passphrase is typed', async () => {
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
    expect(onRemoveLock).not.toHaveBeenCalled();
    expect(view.getByText('Remove lock?')).toBeTruthy();
    expect(view.getByText("This list's items will no longer be encrypted on this device or in future backups.")).toBeTruthy();
  });

  it('cancels Remove lock without calling the callback and keeps the passphrase', async () => {
    const user = userEvent.setup();
    const { view, onRemoveLock } = await renderView();
    await user.type(view.getByLabelText('Passphrase'), 'listly');

    await user.press(view.getByLabelText('Remove lock'));
    await user.press(view.getByLabelText('Cancel'));

    expect(onRemoveLock).not.toHaveBeenCalled();
    expect(view.getByLabelText('Passphrase').props.value).toBe('listly');
  });

  it('removes the lock only after confirming the modal', async () => {
    const user = userEvent.setup();
    const { view, onRemoveLock } = await renderView();
    await user.type(view.getByLabelText('Passphrase'), 'listly');

    await user.press(view.getByLabelText('Remove lock'));
    const removeButtons = view.getAllByLabelText('Remove lock');
    await user.press(removeButtons[removeButtons.length - 1]);

    expect(onRemoveLock).toHaveBeenCalledWith('listly');
    expect(onRemoveLock).toHaveBeenCalledTimes(1);
  });

  it('ignores a second same-tick unlock/remove action while the first is pending', async () => {
    let finish!: () => void;
    const onUnlock = vi.fn(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const onRemoveLock = vi.fn(async () => {});
    const { view } = await renderView({ onUnlock, onRemoveLock });

    await fireEvent.changeText(view.getByLabelText('Passphrase'), 'listly');
    await fireEvent.press(view.getByLabelText('Remove lock'));
    const unlock = view.getByLabelText('Unlock');
    const removeButtons = view.getAllByLabelText('Remove lock');
    const confirm = removeButtons[removeButtons.length - 1];
    type FiberNode = { memoizedProps?: Record<string, unknown>; return?: FiberNode | null };
    const findPress = (instance: typeof unlock): (() => void) => {
      let fiber = (instance as unknown as { unstable_fiber?: FiberNode }).unstable_fiber;
      while (fiber) {
        const onPress = fiber.memoizedProps?.onPress;
        if (typeof onPress === 'function') return onPress as () => void;
        fiber = fiber.return ?? undefined;
      }
      throw new Error('Missing press handler');
    };

    await act(async () => {
      findPress(unlock)();
      findPress(confirm)();
    });
    expect(onUnlock).toHaveBeenCalledTimes(1);
    expect(onRemoveLock).not.toHaveBeenCalled();
    expect(view.getByLabelText('Unlock').props.accessibilityState?.disabled).toBe(true);

    await act(async () => {
      finish();
      await Promise.resolve();
    });
    expect(view.getByLabelText('Unlock').props.accessibilityState?.disabled).toBe(false);
  });

  it('shows the wrong-passphrase error', async () => {
    const { view } = await renderView({ wrongPassphrase: true });
    expect(view.getByText('Wrong passphrase')).toBeTruthy();
  });
});
