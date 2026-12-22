import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import type { DatabaseHandle } from '../../src/database/types';
import { migrateDatabase, readSchemaVersion, SCHEMA_VERSION } from '../../src/database/migrations';
import { initSqlJsOnce, createMockDatabaseSync } from './sqliteMock';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtureDir = path.resolve(here, '..', 'fixtures', 'upgrade');
const fixturePath = path.join(fixtureDir, 'v1.0.0.sql');
const fixtureSql = readFileSync(fixturePath, 'utf8');
const v130FixturePath = path.join(fixtureDir, 'v1.3.0.sql');
const v130FixtureSql = readFileSync(v130FixturePath, 'utf8');

type Row = Record<string, unknown>;

async function dump(db: DatabaseHandle): Promise<Record<string, Row[]>> {
  return {
    collections: await db.getAllAsync<Row>('SELECT * FROM collections ORDER BY id'),
    lists: await db.getAllAsync<Row>('SELECT * FROM lists ORDER BY id'),
    items: await db.getAllAsync<Row>('SELECT * FROM items ORDER BY id'),
    config: await db.getAllAsync<Row>('SELECT * FROM config ORDER BY key'),
    vaults: await db.getAllAsync<Row>('SELECT * FROM vaults ORDER BY list_id'),
  };
}

async function openSqlFixture(sql: string): Promise<DatabaseHandle> {
  const db = createMockDatabaseSync();
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync(sql);
  return db;
}

async function openFixture(): Promise<DatabaseHandle> {
  return openSqlFixture(fixtureSql);
}

async function openV130Fixture(): Promise<DatabaseHandle> {
  return openSqlFixture(v130FixtureSql);
}

describe('1.0.0 upgrade fixture', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  it('is a schema-9 database with rows in every table', async () => {
    const db = await openFixture();
    expect(await readSchemaVersion(db)).toBe(9);

    const data = await dump(db);
    expect(data.collections).toHaveLength(2);
    expect(data.lists).toHaveLength(4);
    expect(data.items).toHaveLength(8);
    expect(data.config).toHaveLength(16);
    expect(data.vaults).toHaveLength(1);

    expect(data.lists.map(l => l.kind)).toEqual(['standard', 'numeric', 'standard', 'standard']);
    expect(data.lists.filter(l => l.pinned === 1)).toHaveLength(2);
    expect(data.lists.filter(l => l.collection_id === null)).toHaveLength(1);
    expect(data.items.some(item => item.pictures !== null)).toBe(true);
    expect(data.items.some(item => item.amount_minor !== null)).toBe(true);
    expect(data.items.some(item => item.note !== null)).toBe(true);
  });

  it('survives the upgrade without dropping or rewriting anything', async () => {
    const db = await openFixture();
    const before = await dump(db);

    await migrateDatabase(db);

    expect(await readSchemaVersion(db)).toBe(SCHEMA_VERSION);
    expect(await dump(db)).toEqual({
      ...before,
      collections: before.collections.map(collection => ({ ...collection, updated_at: null })),
      lists: before.lists.map(list => ({ ...list, currency: null, amount_format: null, updated_at: null })),
    });
  });

  it('is idempotent when initialization runs twice', async () => {
    const db = await openFixture();

    await migrateDatabase(db);
    const afterFirst = await dump(db);
    await migrateDatabase(db);

    expect(await readSchemaVersion(db)).toBe(SCHEMA_VERSION);
    expect(await dump(db)).toEqual(afterFirst);
  });
});

describe('1.3.0 upgrade fixture', () => {
  beforeAll(async () => {
    await initSqlJsOnce();
  });

  it('is a schema-10 database with rows in every table', async () => {
    const db = await openV130Fixture();
    expect(await readSchemaVersion(db)).toBe(10);

    const data = await dump(db);
    expect(data.collections).toHaveLength(2);
    expect(data.lists).toHaveLength(4);
    expect(data.items).toHaveLength(8);
    expect(data.config).toHaveLength(18);
    expect(data.vaults).toHaveLength(1);

    expect(data.lists.map(l => l.kind)).toEqual(['standard', 'numeric', 'standard', 'standard']);
    expect(data.lists.find(l => l.id === 2)).toMatchObject({
      currency: 'currency_euro',
      amount_format: 'comma',
    });
    expect(data.lists.find(l => l.id === 1)).toMatchObject({
      currency: null,
      amount_format: null,
    });
    expect(data.items.some(item => item.pictures !== null)).toBe(true);
    expect(data.items.some(item => item.amount_minor !== null)).toBe(true);
  });

  it('survives the 10 -> 11 upgrade without dropping or rewriting anything', async () => {
    const db = await openV130Fixture();
    const before = await dump(db);

    await migrateDatabase(db);

    expect(await readSchemaVersion(db)).toBe(SCHEMA_VERSION);
    expect(await dump(db)).toEqual({
      ...before,
      collections: before.collections.map(collection => ({ ...collection, updated_at: null })),
      lists: before.lists.map(list => ({ ...list, updated_at: null })),
    });
  });

  it('is idempotent when initialization runs twice', async () => {
    const db = await openV130Fixture();

    await migrateDatabase(db);
    const afterFirst = await dump(db);
    await migrateDatabase(db);

    expect(await readSchemaVersion(db)).toBe(SCHEMA_VERSION);
    expect(await dump(db)).toEqual(afterFirst);
  });
});
