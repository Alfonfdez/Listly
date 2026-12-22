import { DB_KEY_MAP } from './configDefaults';
import { MAX_BACKUP_BYTES, MAX_BACKUP_ROWS } from '../constants/types';
import { utf8ByteLength } from '../utils/byteSize';
import { snapshotSchema, type BackupSnapshot } from './backupSchemas';

export {
  BACKUP_APP,
  BACKUP_FORMAT_VERSION,
  BACKUP_KIND,
  configRowSchema,
  LEGACY_MAX_QUANTITY,
} from './backupSchemas';
export type { BackupSnapshot, ConfigRow } from './backupSchemas';

/** Stable error codes carried by `BackupValidationError.code`. */
export const BACKUP_ERROR = {
  invalidJson: 'invalid_json',
  invalidFormat: 'invalid_format',
  newerVersion: 'newer_version',
  tooLarge: 'too_large',
} as const;
export type BackupValidationCode = (typeof BACKUP_ERROR)[keyof typeof BACKUP_ERROR];

export class BackupValidationError extends Error {
  readonly code: BackupValidationCode;

  constructor(code: BackupValidationCode, message: string) {
    super(message);
    this.name = 'BackupValidationError';
    this.code = code;
  }
}

export interface BackupLimits {
  maxBytes: number;
  maxRows: number;
}

export const BACKUP_LIMITS: BackupLimits = {
  maxBytes: MAX_BACKUP_BYTES,
  maxRows: MAX_BACKUP_ROWS,
};

function failImport(message: string): never {
  throw new BackupValidationError(BACKUP_ERROR.invalidFormat, message);
}

function firstDuplicateId(rows: { id: number }[]): number | null {
  const seen = new Set<number>();
  for (const row of rows) {
    if (seen.has(row.id)) return row.id;
    seen.add(row.id);
  }
  return null;
}

/**
 * Rejects a snapshot whose rows could not be inserted or would leave dangling
 * references, before anything is deleted. Runs twice: once from `parseBackup`
 * (so the user gets the error early) and again in `applyBackup` (so a caller
 * that built a snapshot by hand cannot corrupt the database).
 */
export function assertImportableBackup(
  snapshot: BackupSnapshot,
  limits: BackupLimits = BACKUP_LIMITS,
): void {
  const collections = snapshot.data.collections ?? [];
  const { lists, items } = snapshot.data;
  const vaults = snapshot.data.vaults ?? [];
  const config = snapshot.data.config;

  const rows = collections.length + lists.length + items.length + vaults.length + config.length;
  if (rows > limits.maxRows) {
    throw new BackupValidationError(BACKUP_ERROR.tooLarge, `Backup has more than ${limits.maxRows} rows`);
  }

  const duplicateCollection = firstDuplicateId(collections);
  if (duplicateCollection !== null) failImport(`Duplicate collection id ${duplicateCollection}`);
  const duplicateList = firstDuplicateId(lists);
  if (duplicateList !== null) failImport(`Duplicate list id ${duplicateList}`);
  const duplicateItem = firstDuplicateId(items);
  if (duplicateItem !== null) failImport(`Duplicate item id ${duplicateItem}`);

  const collectionIds = new Set(collections.map(row => row.id));
  for (const list of lists) {
    if (list.collection_id !== null && !collectionIds.has(list.collection_id)) {
      failImport(`List ${list.id} references missing collection ${list.collection_id}`);
    }
  }

  const listIds = new Set(lists.map(row => row.id));
  const itemListIds = new Set<number>();
  for (const item of items) {
    if (!listIds.has(item.list_id)) {
      failImport(`Item ${item.id} references missing list ${item.list_id}`);
    }
    itemListIds.add(item.list_id);
  }

  const vaultIds = new Set<number>();
  for (const vault of vaults) {
    if (vaultIds.has(vault.list_id)) failImport(`Duplicate vault for list ${vault.list_id}`);
    vaultIds.add(vault.list_id);
    if (!listIds.has(vault.list_id)) failImport(`Vault references missing list ${vault.list_id}`);
    if (itemListIds.has(vault.list_id)) {
      failImport(`List ${vault.list_id} has both a vault and plaintext items`);
    }
  }

  const configKeys = new Set<string>();
  for (const row of config) {
    if (configKeys.has(row.key)) failImport(`Duplicate config key ${row.key}`);
    if (!Object.prototype.hasOwnProperty.call(DB_KEY_MAP, row.key)) {
      failImport(`Unknown config key ${row.key}`);
    }
    configKeys.add(row.key);
  }
}

export function parseBackup(json: string, limits: BackupLimits = BACKUP_LIMITS): BackupSnapshot {
  // Check the size before parsing: JSON.parse on a hostile file would already
  // have allocated the whole thing in memory. The cap is in bytes; JS string
  // length counts UTF-16 code units.
  if (utf8ByteLength(json) > limits.maxBytes) {
    throw new BackupValidationError(BACKUP_ERROR.tooLarge, `Backup is larger than ${limits.maxBytes} bytes`);
  }
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new BackupValidationError(BACKUP_ERROR.invalidJson, 'Not valid JSON');
  }
  const result = snapshotSchema.safeParse(raw);
  if (!result.success) {
    throw new BackupValidationError(BACKUP_ERROR.invalidFormat, 'Snapshot does not match the backup format');
  }
  assertImportableBackup(result.data, limits);
  return result.data;
}

export function serializeBackup(snapshot: BackupSnapshot): string {
  return JSON.stringify(snapshot, null, 2);
}
