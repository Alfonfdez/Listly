import { sql } from 'drizzle-orm';
import { read, write } from '../access';
import { config } from '../drizzle/schema';
import { configSchema } from '../schemas';
import { DEFAULT_CONFIG, DB_KEY_OF, decodeConfigValue, sanitizeConfig, toConfigRows } from '../configDefaults';
import type { Config } from '../types';

function parseConfig(rows: { key: string; value: string }[]): Config {
  const stored = new Map(rows.map(row => [row.key, row.value]));
  const next: Record<string, unknown> = { ...DEFAULT_CONFIG };
  // Every setting is decoded and validated on its own: an unknown key is
  // ignored and a corrupt value falls back to that field's default only.
  for (const configKey of Object.keys(DB_KEY_OF) as (keyof Config)[]) {
    const raw = stored.get(DB_KEY_OF[configKey]);
    if (raw === undefined) continue;
    const decoded = decodeConfigValue(configKey, raw);
    if (decoded === null) continue;
    const field = configSchema.shape[configKey].safeParse(decoded);
    if (field.success) {
      next[configKey] = field.data;
    }
  }
  return next as unknown as Config;
}

export const configRepo = {
  async get(): Promise<Config> {
    const rows = await read(async db => db.select({ key: config.key, value: config.value }).from(config).all());
    return sanitizeConfig(rows.length > 0 ? parseConfig(rows) : DEFAULT_CONFIG);
  },

  async save(partial: Partial<Config>): Promise<void> {
    const rows = toConfigRows(partial);
    if (rows.length === 0) return;
    await write(async db => {
      for (const row of rows) {
        await db
          .insert(config)
          .values(row)
          .onConflictDoUpdate({ target: config.key, set: { value: sql`excluded.value` } })
          .run();
      }
    });
  },
};
