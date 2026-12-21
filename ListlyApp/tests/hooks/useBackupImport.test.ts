import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Alert } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { useBackupImport } from '../../src/hooks/useBackupImport';
import { BackupFileTooLargeError } from '../../src/utils/errors';
import { BackupValidationError } from '../../src/database/backup';
import { en } from '../../src/i18n/en';

const { importBackup, pickBackupFile } = vi.hoisted(() => ({
  importBackup: vi.fn(),
  pickBackupFile: vi.fn(),
}));

vi.mock('../../src/database/backupService', () => ({ importBackup }));
vi.mock('../../src/utils/backupIO', () => ({ pickBackupFile }));

type Options = Parameters<typeof useBackupImport>[0];

function makeOptions(overrides: Partial<Options> = {}): Options {
  return {
    labels: en,
    busy: false,
    setBusy: vi.fn(),
    refresh: vi.fn(async () => true),
    reload: vi.fn(async () => true),
    clearListItemsCache: vi.fn(),
    openImportConfirm: vi.fn(),
    closeConfirm: vi.fn(),
    ...overrides,
  };
}

describe('useBackupImport', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;
  let alertSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    importBackup.mockResolvedValue({ missingPhotos: 0 });
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    alertSpy = vi.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
    alertSpy.mockRestore();
  });

  it('picks a backup and opens import confirmation', async () => {
    pickBackupFile.mockResolvedValue('{"app":"Listly"}');
    const options = makeOptions();
    const { result } = await renderHook(() => useBackupImport(options));

    await act(async () => {
      await result.current.handleImport();
    });

    expect(pickBackupFile).toHaveBeenCalledTimes(1);
    expect(options.openImportConfirm).toHaveBeenCalledTimes(1);
    expect(options.setBusy).not.toHaveBeenCalled();
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('stays silent on cancel and reports pick failures', async () => {
    pickBackupFile.mockResolvedValueOnce(null);
    const options = makeOptions();
    const { result } = await renderHook(() => useBackupImport(options));

    await act(async () => {
      await result.current.handleImport();
    });
    expect(options.openImportConfirm).not.toHaveBeenCalled();
    expect(alertSpy).not.toHaveBeenCalled();

    pickBackupFile.mockRejectedValueOnce(new Error('boom'));
    await act(async () => {
      await result.current.handleImport();
    });
    expect(errorSpy).toHaveBeenCalled();
    expect(alertSpy).toHaveBeenLastCalledWith(
      en.settings_import_error_title,
      en.settings_import_error_message,
    );

    errorSpy.mockClear();
    pickBackupFile.mockRejectedValueOnce(new BackupFileTooLargeError());
    await act(async () => {
      await result.current.handleImport();
    });
    expect(errorSpy).not.toHaveBeenCalled();
    expect(alertSpy).toHaveBeenLastCalledWith(
      en.settings_import_too_large_title,
      en.settings_import_too_large_message,
    );
  });

  it('imports the pending backup, clears cache before refresh and settles', async () => {
    pickBackupFile.mockResolvedValue('{"app":"Listly"}');
    importBackup.mockResolvedValue({ missingPhotos: 0 });
    const clearListItemsCache = vi.fn();
    const refresh = vi.fn(async () => true);
    const options = makeOptions({ clearListItemsCache, refresh });
    const { result } = await renderHook(() => useBackupImport(options));

    await act(async () => {
      await result.current.handleImport();
    });
    await act(async () => {
      await result.current.runImport();
    });

    expect(importBackup).toHaveBeenCalledWith('{"app":"Listly"}');
    expect(clearListItemsCache).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(options.reload).toHaveBeenCalledTimes(1);
    expect(clearListItemsCache.mock.invocationCallOrder[0])
      .toBeLessThan(refresh.mock.invocationCallOrder[0]!);
    expect(options.setBusy).toHaveBeenNthCalledWith(1, true);
    expect(options.setBusy).toHaveBeenNthCalledWith(2, false);
    expect(options.closeConfirm).toHaveBeenCalledTimes(1);
    expect(alertSpy).toHaveBeenLastCalledWith(
      en.settings_import_success_title,
      en.settings_import_success_message,
    );

    await act(async () => {
      await result.current.runImport();
    });
    expect(importBackup).toHaveBeenCalledTimes(1);
  });

  it('ignores a second same-tick import while the first is pending', async () => {
    pickBackupFile.mockResolvedValue('{"app":"Listly"}');
    let finish!: (value: { missingPhotos: number }) => void;
    importBackup.mockImplementationOnce(() => new Promise(resolve => {
      finish = resolve;
    }));
    const options = makeOptions();
    const { result } = await renderHook(() => useBackupImport(options));
    await act(async () => {
      await result.current.handleImport();
    });

    let first!: Promise<void>;
    await act(async () => {
      first = result.current.runImport();
      await result.current.runImport();
    });
    expect(importBackup).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish({ missingPhotos: 0 });
      await first;
    });
  });

  it('respects busy and reports import validation and runtime failures', async () => {
    pickBackupFile.mockResolvedValue('{"app":"Listly"}');
    const options = makeOptions();
    const { result, rerender } = await renderHook(
      (props: Options) => useBackupImport(props),
      { initialProps: options },
    );
    await act(async () => {
      await result.current.handleImport();
    });

    await rerender({ ...options, busy: true });
    await act(async () => {
      await result.current.runImport();
    });
    expect(importBackup).not.toHaveBeenCalled();

    await rerender({ ...options, busy: false });
    importBackup.mockRejectedValueOnce(new BackupValidationError('too_large', 'big'));
    await act(async () => {
      await result.current.runImport();
    });
    expect(errorSpy).not.toHaveBeenCalled();
    expect(alertSpy).toHaveBeenLastCalledWith(
      en.settings_import_too_large_title,
      en.settings_import_too_large_message,
    );
    expect(options.closeConfirm).toHaveBeenCalledTimes(1);
    expect(options.setBusy).toHaveBeenLastCalledWith(false);

    await act(async () => {
      await result.current.handleImport();
    });
    importBackup.mockRejectedValueOnce(new Error('boom'));
    await act(async () => {
      await result.current.runImport();
    });
    expect(errorSpy).toHaveBeenCalled();
    expect(alertSpy).toHaveBeenLastCalledWith(
      en.settings_import_error_title,
      en.settings_import_error_message,
    );
    expect(options.closeConfirm).toHaveBeenCalledTimes(2);
  });

  it('clears pending imports and reports missing-photo and refresh variants', async () => {
    pickBackupFile.mockResolvedValue('{"app":"Listly"}');
    const refresh = vi.fn(async () => true);
    const options = makeOptions({ refresh });
    const { result } = await renderHook(() => useBackupImport(options));

    await act(async () => {
      await result.current.handleImport();
    });
    await act(async () => {
      result.current.clearPendingImport();
    });
    await act(async () => {
      await result.current.runImport();
    });
    expect(importBackup).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.handleImport();
    });
    importBackup.mockResolvedValueOnce({ missingPhotos: 2 });
    await act(async () => {
      await result.current.runImport();
    });
    expect(alertSpy).toHaveBeenLastCalledWith(
      en.settings_import_success_title,
      en.settings_import_photos_missing(2),
    );

    await act(async () => {
      await result.current.handleImport();
    });
    refresh.mockResolvedValueOnce(false);
    importBackup.mockResolvedValueOnce({ missingPhotos: 0 });
    await act(async () => {
      await result.current.runImport();
    });
    expect(alertSpy).toHaveBeenLastCalledWith(
      en.settings_refresh_error_title,
      en.settings_refresh_error_message,
    );
  });
});
