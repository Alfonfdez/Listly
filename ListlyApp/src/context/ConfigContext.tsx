import { createContext, useState, useEffect, useCallback, useMemo, useRef, type ReactNode } from 'react';
import { Appearance } from 'react-native';
import { type ColorPalette, darkColors, lightColors } from '../constants/themes';
import { THEMES, type Theme } from '../constants/types';
import { setLanguage } from '../i18n';
import { DEFAULT_CONFIG, sanitizeConfigPatch } from '../database/configDefaults';
import { configRepo } from '../database';
import type { Config } from '../database/types';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { useRequiredContext } from '../hooks/useRequiredContext';

interface ConfigContextType {
  config: Config;
  activeColors: ColorPalette;
  updateConfig: (partial: Partial<Config>) => Promise<void>;
  /** Re-reads the stored config; `false` means the read failed and the UI kept old values. */
  reload: () => Promise<boolean>;
  loading: boolean;
}

const ConfigContext = createContext<ConfigContextType | null>(null);

export function useConfig() {
  return useRequiredContext(ConfigContext, 'useConfig', 'ConfigProvider');
}

function resolveTheme(theme: Theme): Exclude<Theme, 'system'> {
  if (theme === THEMES.system) {
    return Appearance.getColorScheme() === THEMES.dark ? THEMES.dark : THEMES.light;
  }
  return theme;
}

function resolveColors(theme: Theme): ColorPalette {
  return resolveTheme(theme) === THEMES.dark ? darkColors : lightColors;
}

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [activeColors, setActiveColors] = useState<ColorPalette>(() => resolveColors(DEFAULT_CONFIG.theme));
  const configRef = useRef<Config>(DEFAULT_CONFIG);
  // Saves are chained so their order matches the user's actions.
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  const applyConfig = useCallback((next: Config) => {
    configRef.current = next;
    setConfig(next);
    setLanguage(next.language);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const loaded = await configRepo.get();
        if (!active) return;
        applyConfig(loaded);
      } catch (error) {
        logError(ERROR_SCOPE.loadConfig, error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [applyConfig]);

  useEffect(() => {
    setActiveColors(resolveColors(config.theme));
  }, [config.theme]);

  useEffect(() => {
    if (config.theme !== THEMES.system) return;
    const sub = Appearance.addChangeListener(() => {
      setActiveColors(resolveColors(THEMES.system));
    });
    return () => sub?.remove();
  }, [config.theme]);

  const updateConfig = useCallback(async (partial: Partial<Config>) => {
    // Never persist an invalid value: drop the bad keys and keep the rest.
    const valid = sanitizeConfigPatch(partial);
    if (Object.keys(valid).length === 0) return;
    const previous = configRef.current;
    const next = { ...previous, ...valid };
    configRef.current = next;
    setConfig(next);
    if (valid.language) setLanguage(valid.language);
    const run = saveQueue.current.then(() => configRepo.save(valid));
    saveQueue.current = run.then(
      () => undefined,
      () => undefined,
    );
    try {
      await run;
    } catch (error) {
      logError(ERROR_SCOPE.saveConfig, error);
      // Roll back only the keys this failed write introduced and that a newer
      // write has not already changed.
      const current = configRef.current;
      let rollback: Config = current;
      for (const key of Object.keys(valid) as (keyof Config)[]) {
        if (current[key] === next[key]) rollback = { ...rollback, [key]: previous[key] };
      }
      if (rollback !== current) applyConfig(rollback);
    }
  }, [applyConfig]);

  const reload = useCallback(async (): Promise<boolean> => {
    try {
      applyConfig(await configRepo.get());
      return true;
    } catch (error) {
      logError(ERROR_SCOPE.reloadConfig, error);
      return false;
    }
  }, [applyConfig]);

  const value = useMemo(
    () => ({ config, activeColors, updateConfig, reload, loading }),
    [config, activeColors, updateConfig, reload, loading],
  );

  return (
    <ConfigContext.Provider value={value}>
      {children}
    </ConfigContext.Provider>
  );
}
