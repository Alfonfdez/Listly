import { bytesToBase64, bytesToHex, utf8Decode, utf8Encode } from './encoding';

export const KDF_ITERATIONS = 600_000;
export const KDF_DIGEST = 'sha512';
export const KDF_VERSION = 1;
export const KDF_ALGORITHM = 'PBKDF2';
export const VERIFIER_HASH = 'sha256';
const ZERO_SALT_BYTES = 16;
export const AES_KEY_BYTES = 32;
export const AES_KEY_BITS = AES_KEY_BYTES * 8;
export const AES_IV_BYTES = 12;
export const AES_TAG_BYTES = 16;
export const CIPHER_ALGORITHM = 'AES-GCM';
export const NATIVE_CIPHER_ALGORITHM = 'aes-256-gcm';

const VERIFIER_LABEL = 'verifier';

export const VAULT_ERROR = {
  wrongPassphrase: 'wrong_passphrase',
  tampered: 'tampered',
  unsupported: 'unsupported',
} as const;

type VaultErrorCode = (typeof VAULT_ERROR)[keyof typeof VAULT_ERROR];

export class VaultCryptoError extends Error {
  readonly code: VaultErrorCode;

  constructor(code: VaultErrorCode) {
    super(code);
    this.name = 'VaultCryptoError';
    this.code = code;
  }
}

export function isWrongPassphrase(error: unknown): boolean {
  return error instanceof VaultCryptoError && error.code === VAULT_ERROR.wrongPassphrase;
}

export interface VaultPlatformCrypto {
  randomBytes(length: number): Promise<Uint8Array>;
  pbkdf2(passphrase: string, salt: string, iterations: number, digest: string): Promise<Uint8Array>;
  sha256Hex(data: string): Promise<string>;
  encrypt(key: Uint8Array, plaintext: Uint8Array): Promise<string>;
  decrypt(key: Uint8Array, payload: string): Promise<Uint8Array>;
}

export interface SealedVault {
  salt: string;
  iterations: number;
  digest: string;
  verifier: string;
  payload: string;
}

function verifierInput(keyBytes: Uint8Array, saltHex: string): string {
  return `${saltHex}:${VERIFIER_LABEL}:${bytesToBase64(keyBytes)}`;
}

export async function newSalt(platform: VaultPlatformCrypto): Promise<string> {
  return bytesToHex(await platform.randomBytes(ZERO_SALT_BYTES));
}

export async function deriveKey(
  platform: VaultPlatformCrypto,
  passphrase: string,
  saltHex: string,
  iterations: number,
  digest: string,
): Promise<Uint8Array> {
  return platform.pbkdf2(passphrase, saltHex, iterations, digest);
}

export async function makeVerifier(
  platform: VaultPlatformCrypto,
  keyBytes: Uint8Array,
  saltHex: string,
): Promise<string> {
  return platform.sha256Hex(verifierInput(keyBytes, saltHex));
}

export async function seal(
  platform: VaultPlatformCrypto,
  passphrase: string,
  json: string,
  iterations: number,
  digest: string,
): Promise<SealedVault> {
  const salt = await newSalt(platform);
  const keyBytes = await deriveKey(platform, passphrase, salt, iterations, digest);
  try {
    const payload = await platform.encrypt(keyBytes, utf8Encode(json));
    const verifier = await makeVerifier(platform, keyBytes, salt);
    return { salt, iterations, digest, verifier, payload };
  } finally {
    keyBytes.fill(0);
  }
}

export async function unseal(
  platform: VaultPlatformCrypto,
  vault: SealedVault,
  passphrase: string,
): Promise<string> {
  const keyBytes = await deriveKey(platform, passphrase, vault.salt, vault.iterations, vault.digest);
  try {
    const verifier = await makeVerifier(platform, keyBytes, vault.salt);
    if (verifier !== vault.verifier) throw new VaultCryptoError(VAULT_ERROR.wrongPassphrase);
    let plain: Uint8Array;
    try {
      plain = await platform.decrypt(keyBytes, vault.payload);
    } catch {
      throw new VaultCryptoError(VAULT_ERROR.tampered);
    }
    return utf8Decode(plain);
  } finally {
    keyBytes.fill(0);
  }
}

export interface VaultCrypto {
  randomSalt(): Promise<string>;
  seal(passphrase: string, json: string, iterations?: number, digest?: string): Promise<SealedVault>;
  unseal(vault: SealedVault, passphrase: string): Promise<string>;
  verify(vault: SealedVault, passphrase: string): Promise<boolean>;
}

export function bindVaultCrypto(platform: VaultPlatformCrypto): VaultCrypto {
  return {
    randomSalt: () => newSalt(platform),
    seal: (passphrase, json, iterations = KDF_ITERATIONS, digest = KDF_DIGEST) =>
      seal(platform, passphrase, json, iterations, digest),
    unseal: (vault, passphrase) => unseal(platform, vault, passphrase),
    verify: async (vault, passphrase) => {
      const keyBytes = await deriveKey(platform, passphrase, vault.salt, vault.iterations, vault.digest);
      try {
        const verifier = await makeVerifier(platform, keyBytes, vault.salt);
        return verifier === vault.verifier;
      } finally {
        keyBytes.fill(0);
      }
    },
  };
}

