import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react-native';
import { useDataActions } from '../../src/hooks/useDataActions';
import { CONFIRM_ACTIONS } from '../../src/constants/types';
import { en } from '../../src/i18n/en';

const mocks = vi.hoisted(() => ({
  app: { refresh: vi.fn(async () => true), clearListItemsCache: vi.fn() },
  config: { reload: vi.fn(async () => true) },
  useBackupExport: vi.fn(),
  useBackupImport: vi.fn(),
  useDataResetActions: vi.fn(),
}));

vi.mock('../../src/context/AppContext', () => ({ useApp: () => mocks.app }));
vi.mock('../../src/context/ConfigContext', () => ({ useConfig: () => mocks.config }));
vi.mock('../../src/hooks/useLabels', async () => {
  const { en } = await import('../../src/i18n/en');
  return { useLabels: () => en };
});
vi.mock('../../src/hooks/useBackupExport', () => ({
  useBackupExport: (...args: unknown[]) => mocks.useBackupExport(...args),
}));
vi.mock('../../src/hooks/useBackupImport', () => ({
  useBackupImport: (...args: unknown[]) => mocks.useBackupImport(...args),
}));
vi.mock('../../src/hooks/useDataResetActions', () => ({
  useDataResetActions: (...args: unknown[]) => mocks.useDataResetActions(...args),
}));

describe('useDataActions', () => {
  let exportHandler: ReturnType<typeof vi.fn>;
  let importResult: {
    handleImport: ReturnType<typeof vi.fn>;
    runImport: ReturnType<typeof vi.fn>;
    clearPendingImport: ReturnType<typeof vi.fn>;
  };
  let resetActions: {
    runDeleteAll: ReturnType<typeof vi.fn>;
    runFactoryReset: ReturnType<typeof vi.fn>;
  };
  let importOptions: {
    setBusy: (busy: boolean) => void;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    exportHandler = vi.fn();
    importResult = {
      handleImport: vi.fn(),
      runImport: vi.fn(),
      clearPendingImport: vi.fn(),
    };
    resetActions = {
      runDeleteAll: vi.fn(async () => {}),
      runFactoryReset: vi.fn(async () => {}),
    };
    mocks.useBackupExport.mockReturnValue({ handleExport: exportHandler });
    mocks.useBackupImport.mockImplementation((options: { setBusy: (busy: boolean) => void }) => {
      importOptions = options;
      return importResult;
    });
    mocks.useDataResetActions.mockReturnValue(resetActions);
  });

  it('builds confirm descriptors and clears a pending import on cancel', async () => {
    const { result } = await renderHook(() => useDataActions());

    await act(async () => {
      result.current.openConfirm(CONFIRM_ACTIONS.import);
    });
    expect(result.current.confirm).toMatchObject({
      title: en.settings_import_confirm_title,
      destructive: false,
      busy: false,
    });
    await act(async () => {
      result.current.confirm?.onCancel();
    });
    expect(importResult.clearPendingImport).toHaveBeenCalledTimes(1);
    expect(result.current.confirm).toBeNull();

    await act(async () => {
      result.current.openConfirm(CONFIRM_ACTIONS.deleteAll);
    });
    expect(result.current.confirm).toMatchObject({
      title: en.settings_delete_all_confirm_title,
      destructive: true,
    });
    await act(async () => {
      result.current.confirm?.onConfirm();
    });
    expect(result.current.confirm).toBeNull();
    expect(result.current.typedConfirm).toMatchObject({
      confirmationText: 'DELETE',
      title: en.settings_delete_all_confirm_title,
    });
  });

  it('ignores a second same-tick delete-all confirm', async () => {
    let finish!: () => void;
    resetActions.runDeleteAll.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const { result } = await renderHook(() => useDataActions());

    await act(async () => {
      result.current.openConfirm(CONFIRM_ACTIONS.deleteAll);
    });
    await act(async () => {
      result.current.confirm?.onConfirm();
    });
    await act(async () => {
      const onConfirm = result.current.typedConfirm!.onConfirm;
      onConfirm();
      onConfirm();
    });
    expect(resetActions.runDeleteAll).toHaveBeenCalledTimes(1);
    expect(result.current.busy).toBe(true);

    await act(async () => {
      finish();
      await Promise.resolve();
    });
    expect(result.current.busy).toBe(false);
    expect(result.current.typedConfirm).toBeNull();
  });

  it('ignores a second same-tick factory-reset confirm', async () => {
    let finish!: () => void;
    resetActions.runFactoryReset.mockImplementationOnce(() => new Promise<void>(resolve => {
      finish = resolve;
    }));
    const { result } = await renderHook(() => useDataActions());

    await act(async () => {
      result.current.openConfirm(CONFIRM_ACTIONS.reset);
    });
    await act(async () => {
      result.current.confirm?.onConfirm();
    });
    await act(async () => {
      const onConfirm = result.current.typedConfirm!.onConfirm;
      onConfirm();
      onConfirm();
    });
    expect(resetActions.runFactoryReset).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish();
      await Promise.resolve();
    });
    expect(result.current.busy).toBe(false);
    expect(result.current.typedConfirm).toBeNull();
  });

  it('blocks reset while import marks the shared busy state', async () => {
    const { result } = await renderHook(() => useDataActions());

    await act(async () => {
      importOptions.setBusy(true);
    });
    expect(result.current.busy).toBe(true);

    await act(async () => {
      result.current.openConfirm(CONFIRM_ACTIONS.deleteAll);
    });
    await act(async () => {
      result.current.confirm?.onConfirm();
    });
    await act(async () => {
      result.current.typedConfirm?.onConfirm();
      await Promise.resolve();
    });
    expect(resetActions.runDeleteAll).not.toHaveBeenCalled();

    await act(async () => {
      importOptions.setBusy(false);
    });
    await act(async () => {
      result.current.typedConfirm?.onConfirm();
      await Promise.resolve();
    });
    expect(resetActions.runDeleteAll).toHaveBeenCalledTimes(1);
  });

  it('forwards export/import handlers and reflects busy in the import confirm', async () => {
    const { result } = await renderHook(() => useDataActions());

    await act(async () => {
      await result.current.handleExport();
      await result.current.handleImport();
    });
    expect(exportHandler).toHaveBeenCalledTimes(1);
    expect(importResult.handleImport).toHaveBeenCalledTimes(1);

    await act(async () => {
      importOptions.setBusy(true);
      result.current.openConfirm(CONFIRM_ACTIONS.import);
    });
    expect(result.current.confirm).toMatchObject({ busy: true });
    await act(async () => {
      result.current.confirm?.onConfirm();
    });
    expect(importResult.runImport).toHaveBeenCalledTimes(1);
  });
});
