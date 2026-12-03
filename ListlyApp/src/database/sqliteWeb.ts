import initSqlJs from 'sql.js';
import type { Database, SqlJsStatic } from 'sql.js';
import type { DatabaseBindValue, DatabaseHandle, DatabaseRunResult } from './types';
import { DB_STORE_NAME } from './constants';

export const DB_FILE_KEY = DB_STORE_NAME;

export interface DatabaseStorage {
  get(): Promise<Uint8Array | null>;
  set(data: Uint8Array): Promise<void>;
}

let sqlReady: SqlJsStatic | null = null;
let sqlPromise: Promise<SqlJsStatic> | null = null;

type PersistenceErrorListener = (error: unknown) => void;

let persistenceErrorListener: PersistenceErrorListener | null = null;

export function onPersistenceError(listener: PersistenceErrorListener): () => void {
  persistenceErrorListener = listener;
  return () => {
    if (persistenceErrorListener === listener) persistenceErrorListener = null;
  };
}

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
  private readonly storage: DatabaseStorage | null;
  private inTransaction = 0;
  private dirty = false;
  private flushing: Promise<void> | null = null;
  private reportedError = false;

  constructor(db: Database, storage: DatabaseStorage | null = null) {
    this.db = db;
    this.storage = storage;
    this.db.exec('PRAGMA foreign_keys = ON;');
  }

  async execAsync(source: string): Promise<void> {
    this.db.exec(source);
    this.requestPersist();
  }

  async runAsync(source: string, ...params: DatabaseBindValue[]): Promise<DatabaseRunResult> {
    this.db.run(source, params);
    const result: DatabaseRunResult = {
      lastInsertRowId: this.lastInsertRowId(),
      changes: this.db.getRowsModified(),
    };
    this.requestPersist();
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
      throw new Error('Nested transaction detected; runExclusive serializes transactions');
    }
    // BEGIN first: if it throws, the counter must stay at 0 or persistence would
    // be disabled for the rest of the session.
    this.db.exec('BEGIN');
    this.inTransaction += 1;
    let committed = false;
    try {
      await task();
      this.db.exec('COMMIT');
      committed = true;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    } finally {
      this.inTransaction -= 1;
      // A rolled-back transaction left the in-memory database untouched, so
      // there is nothing new to persist.
      if (committed) this.requestPersist();
    }
  }

  close(): void {
    this.db.close();
  }

  /**
   * Explicit durability point (tab hidden/closed). Resolves once the current
   * in-memory database is in storage; never rejects.
   */
  async flush(): Promise<void> {
    if (!this.storage) return;
    if (this.flushing) return this.flushing;
    if (!this.dirty) return;
    return this.startFlush();
  }

  private lastInsertRowId(): number {
    const rows = this.db.exec('SELECT last_insert_rowid() AS id');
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

  /**
   * Marks the database dirty and lets the next microtask persist it, so a burst
   * of statements produces one snapshot instead of one full export per write.
   * Deliberately not awaited by callers: statements are already committed in
   * memory, and a storage failure must never fail the statement.
   */
  private requestPersist(): void {
    if (!this.storage || this.inTransaction > 0) return;
    this.dirty = true;
    if (this.flushing) return;
    void this.startFlush();
  }

  private startFlush(): Promise<void> {
    this.flushing = Promise.resolve()
      .then(() => this.drain())
      .finally(() => {
        this.flushing = null;
      });
    return this.flushing;
  }

  private async drain(): Promise<void> {
    while (this.dirty) {
      this.dirty = false;
      await this.persistOnce();
    }
  }

  private async persistOnce(): Promise<void> {
    if (!this.storage) return;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const bytes = this.db.export();
        // `export()` reopens the connection, so the pragma has to be set again
        // before the next statement runs.
        this.db.exec('PRAGMA foreign_keys = ON;');
        await this.storage.set(bytes);
        return;
      } catch (error) {
        if (attempt === 1) this.reportPersistenceError(error);
      }
    }
  }

  private reportPersistenceError(error: unknown): void {
    // One warning per session: the caller's statement already succeeded, and a
    // repeated toast on every failed snapshot would be noise.
    if (this.reportedError) return;
    this.reportedError = true;
    persistenceErrorListener?.(error);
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
