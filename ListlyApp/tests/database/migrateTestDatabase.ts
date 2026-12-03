import type { DatabaseHandle } from '../../src/database/types';

/**
 * Brings a freshly opened test database up to `SCHEMA_VERSION` through the
 * real migration chain, so the repo suites never test an older schema than the
 * one the app ships. The migrations module is imported lazily because the
 * tests call `vi.resetModules()` before creating their backend.
 */
export async function migrateTestDatabase(db: DatabaseHandle): Promise<void> {
  const { migrateDatabase } = await import('../../src/database/migrations');
  await migrateDatabase(db);
}
