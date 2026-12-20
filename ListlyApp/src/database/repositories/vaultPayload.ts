import { z } from 'zod';
import type { Item, Vault } from '../types';
import { itemSchema } from '../schemas';
import type { SealedVault } from '../../utils/vaultCrypto';

const VAULT_PAYLOAD_INVALID = 'vault payload is not a list';

/** Vault payload rows are full items; keep one type for both stores. */
export type VaultItemRecord = Item;
export type UnlockedItems = VaultItemRecord[];

export function serializeVaultItems(unlocked: UnlockedItems): string {
  return JSON.stringify(unlocked);
}

export function deserializeVaultItems(json: string): UnlockedItems {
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

export function sealedVaultOf(row: Vault): SealedVault {
  return {
    salt: row.salt,
    iterations: row.kdf_iterations,
    digest: row.kdf_digest,
    verifier: row.verifier,
    payload: row.payload,
  };
}
