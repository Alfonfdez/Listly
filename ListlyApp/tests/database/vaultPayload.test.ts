import { describe, expect, it } from 'vitest';
import {
  deserializeVaultItems,
  sealedVaultOf,
  serializeVaultItems,
  type VaultItemRecord,
} from '../../src/database/repositories/vaultPayload';
import type { Vault } from '../../src/database/types';

const ITEM: VaultItemRecord = {
  id: 1,
  list_id: 10,
  name: 'Milk',
  checked: 1,
  note: 'cold',
  position: 0,
  created_at: '2026-01-01 00:00:00',
  updated_at: '2026-01-02 00:00:00',
  pictures: null,
  amount_minor: 1250,
  quantity: 2,
};

const VAULT_ROW: Vault = {
  list_id: 10,
  salt: 'salt-hex',
  kdf_iterations: 600000,
  kdf_digest: 'sha512',
  kdf_version: 1,
  verifier: 'verifier-hash',
  payload: 'encrypted-payload',
  updated_at: '2026-01-02 00:00:00',
};

describe('vaultPayload', () => {
  it('serializes unlocked items as JSON', () => {
    expect(serializeVaultItems([ITEM])).toBe(JSON.stringify([ITEM]));
  });

  it('round-trips valid rows preserving every item field', () => {
    const json = serializeVaultItems([ITEM]);
    expect(deserializeVaultItems(json)).toEqual([ITEM]);
  });

  it('rejects malformed JSON and non-array payloads', () => {
    expect(() => deserializeVaultItems('{not json')).toThrow('vault payload is not a list');
    expect(() => deserializeVaultItems('{"id":1}')).toThrow('vault payload is not a list');
  });

  it('rejects rows that do not match the item schema', () => {
    expect(() => deserializeVaultItems(JSON.stringify([{ id: 1, name: 'Missing fields' }])))
      .toThrow('vault payload is not a list');
    expect(() => deserializeVaultItems(JSON.stringify([{ ...ITEM, quantity: 'two' }])))
      .toThrow('vault payload is not a list');
  });

  it('maps a vault row to the sealed payload shape', () => {
    expect(sealedVaultOf(VAULT_ROW)).toEqual({
      salt: 'salt-hex',
      iterations: 600000,
      digest: 'sha512',
      verifier: 'verifier-hash',
      payload: 'encrypted-payload',
    });
  });
});
