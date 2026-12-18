import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import ListDetailLockModals from '../../src/components/ListDetailLockModals';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';
import { ICONS } from '../../src/constants/icons';

interface LockProps {
  visible: boolean;
  hasPhotos: boolean;
  mode: 'lock' | 'change';
  onCancel: () => void;
  onConfirm: (passphrase: string, currentPassphrase: string) => Promise<void>;
}

interface InfoProps {
  visible: boolean;
  title: string;
  message: string;
  icon: string;
  closeLabel: string;
  onClose: () => void;
}

const seen = vi.hoisted(() => ({
  lock: null as LockProps | null,
  info: null as InfoProps | null,
}));

vi.mock('../../src/components/LockListModal', () => ({
  default: (props: LockProps) => {
    seen.lock = props;
    return null;
  },
}));
vi.mock('../../src/components/InfoModal', () => ({
  default: (props: InfoProps) => {
    seen.info = props;
    return null;
  },
}));

function baseProps(overrides: Partial<Parameters<typeof ListDetailLockModals>[0]> = {}) {
  return {
    locked: false,
    hasPhotos: false,
    lock: {
      visible: false,
      onClose: vi.fn(),
      onConfirm: vi.fn(async () => {}),
    },
    info: { visible: false, onClose: vi.fn() },
    ...overrides,
  };
}

describe('ListDetailLockModals', () => {
  beforeEach(() => {
    resetStub();
    seen.lock = null;
    seen.info = null;
  });

  it('forwards lock visibility, photos flag and lock mode when unlocked', async () => {
    await render(
      <ListDetailLockModals
        {...baseProps({
          locked: false,
          hasPhotos: true,
          lock: { visible: true, onClose: vi.fn(), onConfirm: vi.fn(async () => {}) },
        })}
      />,
    );

    expect(seen.lock).toMatchObject({
      visible: true,
      hasPhotos: true,
      mode: 'lock',
    });
  });

  it('maps locked state to change mode and updates on rerender', async () => {
    const props = baseProps({ locked: true, hasPhotos: true });
    const view = await render(<ListDetailLockModals {...props} />);
    expect(seen.lock?.mode).toBe('change');

    await view.rerender(
      <ListDetailLockModals
        {...props}
        locked={false}
        hasPhotos={false}
        lock={{ ...props.lock, visible: true }}
      />,
    );
    expect(seen.lock).toMatchObject({
      mode: 'lock',
      hasPhotos: false,
      visible: true,
    });
  });

  it('forwards info modal labels, icon, close label and hidden state', async () => {
    await render(
      <ListDetailLockModals
        {...baseProps({
          info: { visible: false, onClose: vi.fn() },
        })}
      />,
    );

    expect(seen.info).toMatchObject({
      visible: false,
      title: en.vault_unsupported_title,
      message: en.vault_unsupported_message,
      icon: ICONS.lock,
      closeLabel: en.common_close,
    });
  });

  it('forwards lock cancel/confirm callbacks and info close callback', async () => {
    const onCloseLock = vi.fn();
    const onConfirmLock = vi.fn(async () => {});
    const onCloseInfo = vi.fn();
    await render(
      <ListDetailLockModals
        {...baseProps({
          lock: { visible: true, onClose: onCloseLock, onConfirm: onConfirmLock },
          info: { visible: true, onClose: onCloseInfo },
        })}
      />,
    );

    seen.lock?.onCancel();
    await seen.lock?.onConfirm('secret', 'old');
    seen.info?.onClose();
    expect(onCloseLock).toHaveBeenCalledTimes(1);
    expect(onConfirmLock).toHaveBeenCalledWith('secret', 'old');
    expect(onCloseInfo).toHaveBeenCalledTimes(1);
  });

  it('updates info visibility and callback targets on rerender', async () => {
    const props = baseProps();
    const view = await render(<ListDetailLockModals {...props} />);
    expect(seen.info?.visible).toBe(false);

    const newClose = vi.fn();
    const newLockClose = vi.fn();
    await view.rerender(
      <ListDetailLockModals
        {...props}
        lock={{ ...props.lock, visible: true, onClose: newLockClose }}
        info={{ visible: true, onClose: newClose }}
      />,
    );
    expect(seen.info?.visible).toBe(true);
    expect(seen.lock?.visible).toBe(true);
    seen.lock?.onCancel();
    seen.info?.onClose();
    expect(newLockClose).toHaveBeenCalledTimes(1);
    expect(newClose).toHaveBeenCalledTimes(1);
  });
});
