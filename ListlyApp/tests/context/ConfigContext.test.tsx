import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { ConfigProvider, useConfig } from '../../src/context/ConfigContext';
import { DEFAULT_CONFIG } from '../../src/database/configDefaults';
import { lightColors } from '../../src/constants/themes';
import type { Config } from '../../src/database/types';

// The global test setup stubs ConfigContext for component tests; this file
// exercises the real provider instead.
vi.unmock('../../src/context/ConfigContext');

const { configGet, configSave } = vi.hoisted(() => ({
  configGet: vi.fn(),
  configSave: vi.fn(),
}));

vi.mock('../../src/database', () => ({
  configRepo: { get: configGet, save: configSave },
}));

function wrapper({ children }: { children: ReactNode }) {
  return <ConfigProvider>{children}</ConfigProvider>;
}

function config(overrides: Partial<Config> = {}): Config {
  return { ...DEFAULT_CONFIG, ...overrides };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(res => {
    resolve = res;
  });
  return { promise, resolve };
}

describe('ConfigContext', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    configGet.mockResolvedValue(config());
    configSave.mockResolvedValue(undefined);
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('starts from the defaults and adopts the stored config', async () => {
    const pending = deferred<Config>();
    configGet.mockReturnValue(pending.promise);
    const { result } = await renderHook(() => useConfig(), { wrapper });

    expect(result.current.loading).toBe(true);
    expect(result.current.config).toEqual(DEFAULT_CONFIG);

    await act(async () => {
      pending.resolve(config({ theme: 'light', language: 'de' }));
      await pending.promise;
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.config.theme).toBe('light');
    expect(result.current.config.language).toBe('de');
    expect(result.current.activeColors).toBe(lightColors);
  });

  it('applies a valid patch, saves it and swaps the palette', async () => {
    const { result } = await renderHook(() => useConfig(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.updateConfig({ theme: 'light' });
    });

    expect(configSave).toHaveBeenCalledWith({ theme: 'light' });
    expect(result.current.config.theme).toBe('light');
    expect(result.current.activeColors).toBe(lightColors);
  });

  it('rolls back and logs when the save fails', async () => {
    configSave.mockRejectedValue(new Error('boom'));
    const { result } = await renderHook(() => useConfig(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.config.theme).toBe('system');
    const initialColors = result.current.activeColors;

    await act(async () => {
      await result.current.updateConfig({ theme: 'dark' });
    });

    expect(result.current.config.theme).toBe('system');
    expect(result.current.activeColors).toBe(initialColors);
    expect(errorSpy).toHaveBeenCalled();
  });

  it('keeps a newer setting when an older save fails', async () => {
    let rejectFirst!: (error: unknown) => void;
    const firstSave = new Promise<void>((_resolve, reject) => {
      rejectFirst = reject;
    });
    configSave
      .mockImplementationOnce(() => firstSave)
      .mockResolvedValueOnce(undefined);
    const { result } = await renderHook(() => useConfig(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      const first = result.current.updateConfig({ theme: 'light' });
      const second = result.current.updateConfig({ textSize: 'large' });
      rejectFirst(new Error('boom'));
      await Promise.allSettled([first, second]);
    });

    expect(result.current.config.theme).toBe('system');
    expect(result.current.config.textSize).toBe('large');
    expect(configSave).toHaveBeenNthCalledWith(1, { theme: 'light' });
    expect(configSave).toHaveBeenNthCalledWith(2, { textSize: 'large' });
  });

  it('ignores an invalid patch entirely', async () => {
    const { result } = await renderHook(() => useConfig(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.updateConfig({ theme: 'neon' as never });
    });

    expect(configSave).not.toHaveBeenCalled();
    expect(result.current.config.theme).toBe('system');
  });

  it('reloads the stored config and reports failures', async () => {
    const { result } = await renderHook(() => useConfig(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    configGet.mockResolvedValueOnce(config({ theme: 'light', language: 'fr' }));
    await act(async () => {
      await expect(result.current.reload()).resolves.toBe(true);
    });
    expect(result.current.config.theme).toBe('light');
    expect(result.current.config.language).toBe('fr');

    configGet.mockRejectedValueOnce(new Error('boom'));
    await act(async () => {
      await expect(result.current.reload()).resolves.toBe(false);
    });
    expect(result.current.config.theme).toBe('light');
    expect(errorSpy).toHaveBeenCalled();
  });
});
