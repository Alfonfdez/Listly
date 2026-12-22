import { FOREIGN_KEYS_SQL, PERSIST_RETRY_ATTEMPTS } from './constants';

export interface DatabaseStorage {
  get(): Promise<Uint8Array | null>;
  set(data: Uint8Array): Promise<void>;
}

export interface PersistenceDb {
  export(): Uint8Array;
  exec(source: string): void;
}

type PersistenceErrorListener = (error: unknown) => void;

let persistenceErrorListener: PersistenceErrorListener | null = null;

export function onPersistenceError(listener: PersistenceErrorListener): () => void {
  persistenceErrorListener = listener;
  return () => {
    if (persistenceErrorListener === listener) persistenceErrorListener = null;
  };
}

/** Coalesces bursts of statements into one snapshot and reports failures once. */
export class SqlJsPersistence {
  private dirty = false;
  private flushing: Promise<void> | null = null;
  private reportedError = false;
  private lastError: unknown = null;

  constructor(
    private readonly db: PersistenceDb,
    private readonly storage: DatabaseStorage | null,
  ) {}

  /**
   * Explicit durability point (tab hidden/closed). Resolves once the current
   * in-memory database is in storage; rejects when the snapshot fails after
   * its retry.
   */
  async flush(): Promise<void> {
    if (!this.storage) return;
    while (this.flushing || this.dirty) {
      if (this.flushing) await this.flushing;
      else if (this.dirty) await this.startFlush();
    }
    if (this.lastError) throw this.lastError;
  }

  /**
   * Marks the database dirty and lets the next microtask persist it, so a burst
   * of statements produces one snapshot instead of one full export per write.
   * Deliberately not awaited by callers: statements are already committed in
   * memory, and a storage failure must never fail the statement.
   */
  requestPersist(inTransaction: boolean): void {
    if (!this.storage || inTransaction) return;
    this.dirty = true;
    if (this.flushing) return;
    this.scheduleFlush();
  }

  private scheduleFlush(): void {
    void this.startFlush().catch(() => {});
  }

  private startFlush(): Promise<void> {
    this.flushing = Promise.resolve()
      .then(() => this.drain())
      .finally(() => {
        this.flushing = null;
        // A write landing between drain() finishing and this cleanup would
        // otherwise stay dirty with no scheduled flush.
        if (this.dirty) this.scheduleFlush();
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
    for (let attempt = 0; attempt < PERSIST_RETRY_ATTEMPTS; attempt += 1) {
      try {
        const bytes = this.db.export();
        // `export()` reopens the connection, so the pragma has to be set again
        // before the next statement runs.
        this.db.exec(FOREIGN_KEYS_SQL);
        await this.storage.set(bytes);
        this.lastError = null;
        return;
      } catch (error) {
        if (attempt === PERSIST_RETRY_ATTEMPTS - 1) {
          this.lastError = error;
          this.reportPersistenceError(error);
          throw error;
        }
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
