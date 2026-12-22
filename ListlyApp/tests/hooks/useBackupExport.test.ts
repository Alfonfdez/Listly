import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Alert } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { useBackupExport } from '../../src/hooks/useBackupExport';
import { ShareResult } from '../../src/constants/shareResult';
import { BackupTooLargeError } from '../../src/utils/errors';
import { en } from '../../src/i18n/en';

const mocks = vi.hoisted(() => ({
  exportBackup: vi.fn(),
  saveBackupFile: vi.fn(),
  saveBackupToDownloads: vi.fn(),
  android: { value: false },
}));

vi.mock('../../src/database/backupService', () => ({ exportBackup: mocks.exportBackup }));
vi.mock('../../src/utils/backupIO', () => ({
  saveBackupFile: mocks.saveBackupFile,
  saveBackupToDownloads: mocks.saveBackupToDownloads,
}));
vi.mock('../../src/utils/platform', async () => {
  const actual = await vi.importActual<typeof import('../../src/utils/platform')>(
    '../../src/utils/platform',
  );
  return { ...actual, isAndroidPlatform: () => mocks.android.value };
});

describe('useBackupExport', () => {
  let alertSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.android.value = false;
    mocks.exportBackup.mockResolvedValue('{"app":"Listly"}');
    mocks.saveBackupFile.mockResolvedValue(ShareResult.SAVED);
    mocks.saveBackupToDownloads.mockResolvedValue(true);
    alertSpy = vi.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    alertSpy.mockRestore();
  });

  it('shares the backup and reports success', async () => {
    const { result } = await renderHook(() => useBackupExport({ labels: en }));

    await act(async () => {
      await result.current.handleExport();
    });

    expect(mocks.exportBackup).toHaveBeenCalledTimes(1);
    expect(mocks.saveBackupFile).toHaveBeenCalledWith('{"app":"Listly"}');
    expect(alertSpy).toHaveBeenCalledWith(en.settings_export_success_title, en.settings_export_success_message);
  });

  it('stays silent when the share sheet is dismissed', async () => {
    mocks.saveBackupFile.mockResolvedValue(ShareResult.DISMISSED);
    const { result } = await renderHook(() => useBackupExport({ labels: en }));

    await act(async () => {
      await result.current.handleExport();
    });

    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('reports export failures and maps oversized backups without logging', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.exportBackup.mockRejectedValueOnce(new Error('boom'));
    const { result } = await renderHook(() => useBackupExport({ labels: en }));

    await act(async () => {
      await result.current.handleExport();
    });
    expect(errorSpy).toHaveBeenCalled();
    expect(alertSpy).toHaveBeenLastCalledWith(en.settings_export_error_title, en.settings_export_error_message);

    errorSpy.mockClear();
    mocks.exportBackup.mockRejectedValueOnce(new BackupTooLargeError(200, 100));
    await act(async () => {
      await result.current.handleExport();
    });
    expect(errorSpy).not.toHaveBeenCalled();
    expect(alertSpy).toHaveBeenLastCalledWith(
      en.settings_export_too_large_title,
      en.settings_export_too_large_message,
    );
    errorSpy.mockRestore();
  });

  it('saves to Downloads on Android and shares from the alert action', async () => {
    mocks.android.value = true;
    const { result } = await renderHook(() => useBackupExport({ labels: en }));

    await act(async () => {
      await result.current.handleExport();
    });

    expect(mocks.saveBackupToDownloads).toHaveBeenCalledWith('{"app":"Listly"}');
    expect(mocks.saveBackupFile).not.toHaveBeenCalled();
    const buttons = alertSpy.mock.calls[0]?.[2] as { text: string; onPress?: () => void }[];
    expect(buttons.map(button => button.text)).toEqual([
      en.settings_export_share_action,
      en.settings_export_done_action,
    ]);

    await act(async () => {
      buttons[0]?.onPress?.();
      await Promise.resolve();
    });
    expect(mocks.saveBackupFile).toHaveBeenCalledWith('{"app":"Listly"}');
  });

  it('ignores a second same-tick Android share action while the first is pending', async () => {
    mocks.android.value = true;
    let finish!: (value: string) => void;
    mocks.saveBackupFile.mockImplementationOnce(() => new Promise<string>(resolve => {
      finish = resolve;
    }));
    const { result } = await renderHook(() => useBackupExport({ labels: en }));

    await act(async () => {
      await result.current.handleExport();
    });
    const buttons = alertSpy.mock.calls[0]?.[2] as { onPress?: () => void }[];
    await act(async () => {
      buttons[0]?.onPress?.();
      buttons[0]?.onPress?.();
      await Promise.resolve();
    });
    expect(mocks.saveBackupFile).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish(ShareResult.SAVED);
      await Promise.resolve();
      await Promise.resolve();
    });
  });

  it('reports a share failure from the Android alert action', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.android.value = true;
    mocks.saveBackupFile.mockRejectedValueOnce(new Error('share boom'));
    const { result } = await renderHook(() => useBackupExport({ labels: en }));

    await act(async () => {
      await result.current.handleExport();
    });
    const buttons = alertSpy.mock.calls[0]?.[2] as { onPress?: () => void }[];
    await act(async () => {
      buttons[0]?.onPress?.();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(alertSpy).toHaveBeenLastCalledWith(
      en.settings_export_error_title,
      en.settings_export_error_message,
    );
    errorSpy.mockRestore();
  });

  it('ignores a second same-tick export while the first is pending', async () => {
    let finish!: (value: string) => void;
    mocks.exportBackup.mockImplementationOnce(() => new Promise<string>(resolve => {
      finish = resolve;
    }));
    const { result } = await renderHook(() => useBackupExport({ labels: en }));

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.handleExport();
      await result.current.handleExport();
    });
    expect(mocks.exportBackup).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish('{"app":"Listly"}');
      await first;
    });
    expect(mocks.saveBackupFile).toHaveBeenCalledTimes(1);
  });
});
