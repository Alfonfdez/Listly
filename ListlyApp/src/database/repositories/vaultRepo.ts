import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { read, write } from '../access';
import { items, vaults } from '../drizzle/schema';
import type { Item, Vault } from '../types';
import { itemSchema, vaultSchema } from '../schemas';
import { parseRowOrNull, parseRows } from '../validate';
import { dbTimestamp } from '../../utils/formatters';
import { parseItemPhotos } from '../../utils/itemPhotos';
import { vaultCrypto, KDF_ITERATIONS, KDF_DIGEST, KDF_VERSION, VaultCryptoError, VAULT_ERROR, type SealedVault } from '../../utils/vaultCrypto';
import { itemInsertValues } from './shared';

const VAULT_NOT_FOUND = 'vault not found';
const VAULT_PAYLOAD_INVALID = 'vault payload is not a list';
/** Photos are not encrypted in v1, so a photo item cannot enter a vault. */
const VAULT_PHOTOS_NOT_ALLOWED = 'locked lists cannot contain photos';

/** Vault payload rows are full items; keep one type for both stores. */
export type VaultItemRecord = Item;
export type UnlockedItems = VaultItemRecord[];

function serializeItems(unlocked: UnlockedItems): string {
  return JSON.stringify(unlocked);
}

function deserializeItems(json: string): UnlockedItems {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error(VAULT_PAYLOAD_INVALID);
  }
  const result = z.array(itemSchema).safeParse(parsed);
  if (!result.success) throw new Error(VAULT_PAYLOAD_INVALID);
  return result.data;
}

function sealedOf(row: Vault): SealedVault {
  return {
    salt: row.salt,
    iterations: row.kdf_iterations,
    digest: row.kdf_digest,
    verifier: row.verifier,
    payload: row.payload,
  };
}

async function readVault(listId: number): Promise<Vault | null> {
  return read(async db =>
    parseRowOrNull(vaultSchema, 'vaults', await db.select().from(vaults).where(eq(vaults.list_id, listId)).get()));
}

export const vaultRepo = {
  async listIds(): Promise<number[]> {
    const rows = await read(async db => db.select({ list_id: vaults.list_id }).from(vaults).all());
    return rows.map(row => row.list_id);
  },

  async exists(listId: number): Promise<boolean> {
    return (await readVault(listId)) !== null;
  },

  async meta(listId: number): Promise<Vault | null> {
    return await readVault(listId);
  },

  async readPlainItems(listId: number): Promise<UnlockedItems> {
    return read(async db => {
      const rows = await db.select().from(items).where(eq(items.list_id, listId)).orderBy(asc(items.position)).all();
      return parseRows(itemSchema, 'items', rows);
    });
  },

  async lock(listId: number, passphrase: string, unlocked: UnlockedItems): Promise<void> {
    // Second line of defence behind the lock modal: photos are not encrypted
    // in v1, so a photo reference must never end up inside the ciphertext.
    if (unlocked.some(item => parseItemPhotos(item.pictures).length > 0)) {
      throw new Error(VAULT_PHOTOS_NOT_ALLOWED);
    }
    const sealed = await vaultCrypto.seal(passphrase, serializeItems(unlocked), KDF_ITERATIONS, KDF_DIGEST);
    const updatedAt = dbTimestamp();
    await write(async tx => {
      await tx.delete(vaults).where(eq(vaults.list_id, listId)).run();
      await tx
        .insert(vaults)
        .values({
          list_id: listId,
          salt: sealed.salt,
          kdf_iterations: sealed.iterations,
          kdf_digest: sealed.digest,
          kdf_version: KDF_VERSION,
          verifier: sealed.verifier,
          payload: sealed.payload,
          updated_at: updatedAt,
        })
        .run();
      await tx.delete(items).where(eq(items.list_id, listId)).run();
    });
  },

  async unlock(listId: number, passphrase: string): Promise<UnlockedItems> {
    const row = await readVault(listId);
    if (!row) throw new Error(VAULT_NOT_FOUND);
    return deserializeItems(await vaultCrypto.unseal(sealedOf(row), passphrase));
  },

  async saveUnlocked(listId: number, passphrase: string, unlocked: UnlockedItems): Promise<void> {
    // Deliberately not photo-guarded: an imported/legacy payload may already
    // carry pictures and must stay editable instead of blocking every save.
    const row = await readVault(listId);
    if (!row) throw new Error(VAULT_NOT_FOUND);
    const sealed = await vaultCrypto.seal(
      passphrase,
      serializeItems(unlocked),
      row.kdf_iterations,
      row.kdf_digest,
    );
    await write(async db => {
      await db
        .update(vaults)
        .set({ salt: sealed.salt, verifier: sealed.verifier, payload: sealed.payload, updated_at: dbTimestamp() })
        .where(eq(vaults.list_id, listId))
        .run();
    });
  },

  async changePassphrase(listId: number, currentPassphrase: string, newPassphrase: string): Promise<void> {
    const row = await readVault(listId);
    if (!row) throw new Error(VAULT_NOT_FOUND);
    const sealed = sealedOf(row);
    if (!(await vaultCrypto.verify(sealed, currentPassphrase))) {
      throw new VaultCryptoError(VAULT_ERROR.wrongPassphrase);
    }
    const json = await vaultCrypto.unseal(sealed, currentPassphrase);
    const resealed = await vaultCrypto.seal(newPassphrase, json, row.kdf_iterations, row.kdf_digest);
    await write(async db => {
      await db
        .update(vaults)
        .set({
          salt: resealed.salt,
          verifier: resealed.verifier,
          payload: resealed.payload,
          updated_at: dbTimestamp(),
        })
        .where(eq(vaults.list_id, listId))
        .run();
    });
  },

  async removeLock(listId: number, passphrase: string): Promise<void> {
    const row = await readVault(listId);
    if (!row) throw new Error(VAULT_NOT_FOUND);
    const unlocked = deserializeItems(await vaultCrypto.unseal(sealedOf(row), passphrase));
    await write(async tx => {
      for (const item of unlocked) {
        await tx
          .insert(items)
          .values(itemInsertValues({
            // Vault-only temp ids are negative and can repeat across vaults;
            // let SQLite assign a fresh positive id instead. Positive ids keep
            // their value, so a normal lock/unlock round-trip is stable.
            id: item.id > 0 ? item.id : undefined,
            listId,
            name: item.name,
            checked: item.checked,
            note: item.note,
            pictures: item.pictures,
            position: item.position,
            amountMinor: item.amount_minor,
            quantity: item.quantity,
            createdAt: item.created_at,
            updatedAt: item.updated_at,
          }))
          .run();
      }
      await tx.delete(vaults).where(eq(vaults.list_id, listId)).run();
    });
  },
};
