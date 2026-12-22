import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  createSqlJsDatabase,
  getSqlJsStatic,
  onPersistenceError,
  SqlJsDatabase,
} from '../../src/database/sqliteWeb';
import { initSqlJsOnce } from './sqliteMock';

function makeStorage() {
  return {
    get: vi.fn(async (): Promise<Uint8Array | null> => null),
    set: vi.fn(async (): Promise<void> => {}),
  };
}

function makeDatabase(storage: ReturnType<typeof makeStorage> | null) {
  const SQL = getSqlJsStatic();
  if (!SQL) throw new Error('sql.js not initialized: call initSqlJsOnce() first');
  const raw = new SQL.Database();
  return { db: new SqlJsDatabase(raw, storage), raw };
}

async function createTable(db: SqlJsDatabase): Promise<void> {
  await db.execAsync('CREATE TABLE t (id INTEGER PRIMARY KEY AUTOINCREMENT, v TEXT)');
}

describe('SqlJsDatabase persistence', () => {
  let cleanups: (() => void)[] = [];

  beforeAll(async () => {
    await initSqlJsOnce();
  });

  afterEach(() => {
    for (const cleanup of cleanups) cleanup();
    cleanups = [];
  });

  function listen(): ReturnType<typeof vi.fn> {
    const listener = vi.fn();
    cleanups.push(onPersistenceError(listener));
    return listener;
  }

  it('coalesces a burst of statements into one snapshot', async () => {
    const storage = makeStorage();
    const { db } = makeDatabase(storage);
    await createTable(db);
    storage.set.mockClear();

    void db.runAsync('INSERT INTO t (v) VALUES (?)', 'a');
    void db.runAsync('INSERT INTO t (v) VALUES (?)', 'b');
    void db.execAsync('UPDATE t SET v = v');
    await db.flush();

    expect(storage.set).toHaveBeenCalledTimes(1);
    await expect(db.getAllAsync<{ n: number }>('SELECT COUNT(*) AS n FROM t')).resolves.toEqual([{ n: 2 }]);
  });

  it('persists once after a transaction commits and not while it is open', async () => {
    const storage = makeStorage();
    const { db } = makeDatabase(storage);
    await createTable(db);
    storage.set.mockClear();

    await db.withTransactionAsync(async () => {
      await db.runAsync('INSERT INTO t (v) VALUES (?)', 'a');
      await db.runAsync('INSERT INTO t (v) VALUES (?)', 'b');
      expect(storage.set).not.toHaveBeenCalled();
    });
    await db.flush();

    expect(storage.set).toHaveBeenCalledTimes(1);
  });

  it('does not persist a rolled-back transaction', async () => {
    const storage = makeStorage();
    const { db } = makeDatabase(storage);
    await createTable(db);
    storage.set.mockClear();

    await expect(
      db.withTransactionAsync(async () => {
        await db.runAsync('INSERT INTO t (v) VALUES (?)', 'a');
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');
    await db.flush();

    expect(storage.set).not.toHaveBeenCalled();
    await expect(db.getAllAsync('SELECT * FROM t')).resolves.toEqual([]);
  });

  it('rejects a nested transaction without leaving the counter stuck', async () => {
    const storage = makeStorage();
    const { db } = makeDatabase(storage);

    await expect(
      db.withTransactionAsync(async () => {
        await db.withTransactionAsync(async () => {});
      }),
    ).rejects.toThrow(/Nested transaction/);

    await createTable(db);
    await db.flush();
    expect(storage.set).toHaveBeenCalledTimes(1);
  });

  it('keeps persisting when BEGIN itself fails', async () => {
    const storage = makeStorage();
    const { db, raw } = makeDatabase(storage);
    const originalExec = raw.exec.bind(raw);
    raw.exec = ((source: string, ...rest: never[]) => {
      if (source === 'BEGIN') throw new Error('begin failed');
      return originalExec(source, ...rest);
    }) as typeof raw.exec;
    await createTable(db);
    storage.set.mockClear();

    await expect(db.withTransactionAsync(async () => {})).rejects.toThrow('begin failed');

    await db.runAsync('INSERT INTO t (v) VALUES (?)', 'after');
    await db.flush();

    // A stuck transaction counter would have disabled persistence for good.
    expect(storage.set).toHaveBeenCalledTimes(1);
  });

  it('retries once and resolves when the second attempt succeeds', async () => {
    const storage = makeStorage();
    const { db } = makeDatabase(storage);
    await createTable(db);
    storage.set.mockClear();
    storage.set.mockRejectedValueOnce(new Error('transient'));
    const listener = listen();

    await db.execAsync('INSERT INTO t (v) VALUES (?)');
    await db.flush();

    expect(storage.set).toHaveBeenCalledTimes(2);
    expect(listener).not.toHaveBeenCalled();
  });

  it('never fails a committed statement and reports a persistent failure once', async () => {
    const storage = makeStorage();
    const db = await createSqlJsDatabase(null, storage);
    storage.set.mockRejectedValue(new Error('disk full'));
    const listener = listen();

    await expect(db.execAsync('CREATE TABLE t (x INTEGER);')).resolves.toBeUndefined();
    await expect(db.flush()).rejects.toThrow('disk full');
    expect(storage.set).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenCalledTimes(1);

    // Later failures stay quiet; the statement still landed in memory.
    await db.execAsync('INSERT INTO t (x) VALUES (1);');
    await expect(db.flush()).rejects.toThrow('disk full');
    expect(listener).toHaveBeenCalledTimes(1);
    await expect(db.getAllAsync('SELECT x FROM t')).resolves.toEqual([{ x: 1 }]);
    db.close();
  });

  it('never exports when there is no storage', async () => {
    const { db, raw } = makeDatabase(null);
    const exportSpy = vi.spyOn(raw, 'export');

    await createTable(db);
    await db.runAsync('INSERT INTO t (v) VALUES (?)', 'a');
    await db.flush();

    expect(exportSpy).not.toHaveBeenCalled();
  });

  it('does not export again when nothing changed', async () => {
    const storage = makeStorage();
    const { db, raw } = makeDatabase(storage);
    await createTable(db);
    await db.flush();
    const exportSpy = vi.spyOn(raw, 'export');

    await db.flush();
    await db.flush();

    expect(exportSpy).not.toHaveBeenCalled();
  });
});
