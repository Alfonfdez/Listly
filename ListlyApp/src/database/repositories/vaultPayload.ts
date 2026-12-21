import { z } from 'zod';
import type { Item, Vault } from '../types';
import { itemSchema } from '../schemas';
import { DOMAIN_ERRORS } from '../../constants/domainErrors';
import type { SealedVault } from '../../utils/vaultCrypto';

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
    throw new Error(DOMAIN_ERRORS.vaultPayloadInvalid);
  }
  const result = z.array(itemSchema).safeParse(parsed);
  if (!result.success) throw new Error(DOMAIN_ERRORS.vaultPayloadInvalid);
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
