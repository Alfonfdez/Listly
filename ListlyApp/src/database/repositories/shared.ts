import { and, eq, ne, sql, type AnyColumn, type SQL } from 'drizzle-orm';
import type { z } from 'zod';
import { write } from '../access';
import type { DrizzleDb } from '../drizzle/engine';
import { items } from '../drizzle/schema';
import { parseRowOrNull } from '../validate';
import { invalidInsertRowMessage } from '../../constants/domainErrors';
import { dbTimestamp } from '../../utils/formatters';
import { pickDefined } from '../../utils/pickDefined';
import type { RepoTable } from './positions';

export * from './positions';
export * from './itemCopy';

export const countsSelection = {
  total: sql<number>`COUNT(${items.id})`,
  completed: sql<number>`COALESCE(SUM(CASE WHEN ${items.checked} = 1 THEN 1 ELSE 0 END), 0)`,
};

/**
 * Validates the row an `INSERT … RETURNING` wrote. A missing or invalid row here
 * is a write bug, so it throws instead of skipping like the read path does.
 */
export function requireCreatedRow<T>(schema: z.ZodType<T>, table: string, rows: unknown[]): T {
  const row = parseRowOrNull(schema, table, rows[0]);
  if (!row) throw new Error(invalidInsertRowMessage(table));
  return row;
}

/** `LOWER(column) = LOWER(value)`: the shared uniqueness check of the repos. */
export function caseInsensitiveEquals(column: AnyColumn, value: string): SQL {
  return sql`LOWER(${column}) = LOWER(${value})`;
}

/** Rows in one collection, or the standalone ones when `collectionId` is null. */
export function inCollection(column: AnyColumn, collectionId: number | null): SQL {
  return collectionId === null ? sql`${column} IS NULL` : eq(column, collectionId);
}

export async function countRows(db: DrizzleDb, table: RepoTable, conditions: SQL[]): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(table)
    .where(and(...conditions))
    .all();
  return rows[0]?.count ?? 0;
}

export interface NameExistsOptions {
  excludeId?: number;
  /** Additional conditions the row must also satisfy (e.g. a parent list). */
  where?: SQL[];
}

/** Case-insensitive uniqueness check with an optional row to exclude (update-self). */
export async function nameExists(
  db: DrizzleDb,
  table: RepoTable,
  nameColumn: AnyColumn,
  idColumn: AnyColumn,
  name: string,
  { excludeId, where = [] }: NameExistsOptions = {},
): Promise<boolean> {
  const conditions: SQL[] = [...where, caseInsensitiveEquals(nameColumn, name)];
  if (excludeId !== undefined) conditions.push(ne(idColumn, excludeId));
  return (await countRows(db, table, conditions)) > 0;
}

/** Applies only defined fields plus `updated_at`; an empty patch is a no-op. */
export async function updateWithTimestamp<T extends RepoTable>(
  table: T,
  idColumn: AnyColumn,
  id: number,
  values: Partial<T['$inferInsert']>,
): Promise<void> {
  const set = pickDefined(values);
  if (Object.keys(set).length === 0) return;
  await write(async db => {
    await db
      .update(table)
      .set({ ...set, updated_at: dbTimestamp() } as never)
      .where(eq(idColumn, id))
      .run();
  });
}
