import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/database/configDefaults';
import { LANGUAGES } from '../../src/constants/languages';
import { initSqlJsOnce, resetMockDatabase } from './sqliteMock';

vi.mock('expo-sqlite', async () => {
  const mod = await import('./sqliteMock');
  return { openDatabaseSync: mod.openDatabaseSync };
});

await import('expo-sqlite');

describe('configRepo', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  beforeEach(async () => {
    vi.resetModules();
    resetMockDatabase();
    const { initDatabase } = await import('../../src/database/database');
    await initDatabase();
  });

  async function backend() {
    const { configRepo } = await import('../../src/database/repositories/configRepo');
    const { getDatabase } = await import('../../src/database/database');
    return { configRepo, db: await getDatabase() };
  }

  it('repairs one corrupt value without resetting the other settings', async () => {
    const { configRepo, db } = await backend();
    await configRepo.save({ language: LANGUAGES.es, showNotes: false });
    await db.runAsync("INSERT INTO config (key, value) VALUES ('theme', 'neon') ON CONFLICT(key) DO UPDATE SET value = 'neon'");

    const config = await configRepo.get();

    expect(config.theme).toBe(DEFAULT_CONFIG.theme);
    expect(config.language).toBe(LANGUAGES.es);
    expect(config.showNotes).toBe(false);
  });

  it('ignores unknown keys and fills the missing ones with defaults', async () => {
    const { configRepo, db } = await backend();
    await db.runAsync("INSERT INTO config (key, value) VALUES ('unknown_key', 'x')");

    await expect(configRepo.get()).resolves.toEqual(DEFAULT_CONFIG);
  });

  it('treats a non-literal boolean as invalid instead of false', async () => {
    const { configRepo, db } = await backend();
    await configRepo.save({ showNotes: false });
    await db.runAsync("INSERT INTO config (key, value) VALUES ('show_notes', 'yes') ON CONFLICT(key) DO UPDATE SET value = 'yes'");

    expect((await configRepo.get()).showNotes).toBe(true);
  });
});
