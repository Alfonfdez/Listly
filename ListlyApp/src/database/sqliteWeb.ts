import initSqlJs from 'sql.js';
import type { Database, SqlJsStatic } from 'sql.js';
import type { DatabaseBindValue, DatabaseHandle, DatabaseRunResult } from './types';
import {
  BEGIN_SQL,
  COMMIT_SQL,
  DB_STORE_NAME,
  FOREIGN_KEYS_SQL,
  LAST_INSERT_ROWID_SQL,
  ROLLBACK_SQL,
} from './constants';
import { DOMAIN_ERRORS } from '../constants/domainErrors';
import {
  SqlJsPersistence,
  type DatabaseStorage,
} from './sqliteWebPersistence';

export { onPersistenceError } from './sqliteWebPersistence';
export type { DatabaseStorage } from './sqliteWebPersistence';

export const DB_FILE_KEY = DB_STORE_NAME;

let sqlReady: SqlJsStatic | null = null;
let sqlPromise: Promise<SqlJsStatic> | null = null;

function initSqlJsEngine(locateFile?: (file: string) => string): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    const attempt = (locateFile ? initSqlJs({ locateFile }) : initSqlJs()).then((sql) => {
      sqlReady = sql;
      return sql;
    });
    // A rejected load must not poison every later attempt: drop the cached
    // promise so a retry (or a reconnect) can succeed.
    sqlPromise = attempt.catch((error: unknown) => {
      sqlPromise = null;
      throw error;
    });
  }
  return sqlPromise;
}

export function getSqlJsStatic(): SqlJsStatic | null {
  return sqlReady;
}

export class SqlJsDatabase implements DatabaseHandle {
  private readonly db: Database;
  private readonly persistence: SqlJsPersistence;
  private inTransaction = 0;

  constructor(db: Database, storage: DatabaseStorage | null = null) {
    this.db = db;
    this.persistence = new SqlJsPersistence(db, storage);
    this.db.exec(FOREIGN_KEYS_SQL);
  }

  async execAsync(source: string): Promise<void> {
    this.db.exec(source);
    this.persistence.requestPersist(this.inTransaction > 0);
  }

  async runAsync(source: string, ...params: DatabaseBindValue[]): Promise<DatabaseRunResult> {
    this.db.run(source, params);
    const result: DatabaseRunResult = {
      lastInsertRowId: this.lastInsertRowId(),
      changes: this.db.getRowsModified(),
    };
    this.persistence.requestPersist(this.inTransaction > 0);
    return result;
  }

  async getFirstAsync<T>(source: string, ...params: DatabaseBindValue[]): Promise<T | null> {
    const rows = this.all<T>(source, params);
    return rows.length > 0 ? rows[0] : null;
  }

  async getAllAsync<T>(source: string, ...params: DatabaseBindValue[]): Promise<T[]> {
    return this.all<T>(source, params);
  }

  async withTransactionAsync(task: () => Promise<void>): Promise<void> {
    if (this.inTransaction > 0) {
      throw new Error(DOMAIN_ERRORS.nestedTransaction);
    }
    // BEGIN first: if it throws, the counter must stay at 0 or persistence would
    // be disabled for the rest of the session.
    this.db.exec(BEGIN_SQL);
    this.inTransaction += 1;
    let committed = false;
    try {
      await task();
      this.db.exec(COMMIT_SQL);
      committed = true;
    } catch (error) {
      this.db.exec(ROLLBACK_SQL);
      throw error;
    } finally {
      this.inTransaction -= 1;
      // A rolled-back transaction left the in-memory database untouched, so
      // there is nothing new to persist.
      if (committed) this.persistence.requestPersist(this.inTransaction > 0);
    }
  }

  close(): void {
    this.db.close();
  }

  /**
   * Explicit durability point (tab hidden/closed). Resolves once the current
   * in-memory database is in storage; rejects when the snapshot fails after
   * its retry.
   */
  async flush(): Promise<void> {
    return this.persistence.flush();
  }

  private lastInsertRowId(): number {
    const rows = this.db.exec(LAST_INSERT_ROWID_SQL);
    return rows.length > 0 ? (rows[0].values[0][0] as number) : 0;
  }

  private all<T>(source: string, params: DatabaseBindValue[]): T[] {
    const stmt = this.db.prepare(source);
    try {
      stmt.bind(params);
      const rows: T[] = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject() as T);
      }
      return rows;
    } finally {
      stmt.free();
    }
  }
}

export async function createSqlJsDatabase(
  bytes: Uint8Array | null,
  storage: DatabaseStorage | null = null,
  locateFile?: (file: string) => string,
): Promise<SqlJsDatabase> {
  const SQL = await initSqlJsEngine(locateFile);
  return new SqlJsDatabase(new SQL.Database(bytes ?? undefined), storage);
}
