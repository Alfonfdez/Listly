import type { VaultPlatformCrypto } from './vaultCryptoCore';
import {
  bindVaultCrypto,
  AES_IV_BYTES,
  AES_KEY_BITS,
  AES_TAG_BYTES,
  CIPHER_ALGORITHM,
  KDF_ALGORITHM,
  VERIFIER_HASH,
} from './vaultCryptoCore';
import {
  base64ToBytes,
  bytesToBase64,
  bytesToHex,
  utf8Encode,
  webCryptoHashName,
} from './encoding';

const RAW_KEY_FORMAT = 'raw';

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return copy.buffer;
}

const platform: VaultPlatformCrypto = {
  async randomBytes(length: number): Promise<Uint8Array> {
    return globalThis.crypto.getRandomValues(new Uint8Array(length));
  },

  async pbkdf2(passphrase: string, salt: string, iterations: number, digest: string): Promise<Uint8Array> {
    const subtle = globalThis.crypto.subtle;
    const keyMaterial = await subtle.importKey(
      RAW_KEY_FORMAT,
      utf8Encode(passphrase),
      KDF_ALGORITHM,
      false,
      ['deriveBits'],
    );
    const bits = await subtle.deriveBits(
      { name: KDF_ALGORITHM, salt: utf8Encode(salt), iterations, hash: webCryptoHashName(digest) },
      keyMaterial,
      AES_KEY_BITS,
    );
    return new Uint8Array(bits);
  },

  async sha256Hex(data: string): Promise<string> {
    const digest = await globalThis.crypto.subtle.digest(webCryptoHashName(VERIFIER_HASH), utf8Encode(data));
    return bytesToHex(new Uint8Array(digest));
  },

  async encrypt(key: Uint8Array, plaintext: Uint8Array): Promise<string> {
    const subtle = globalThis.crypto.subtle;
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(AES_IV_BYTES));
    const cryptoKey = await subtle.importKey(RAW_KEY_FORMAT, toArrayBuffer(key), { name: CIPHER_ALGORITHM }, false, ['encrypt']);
    const sealed = await subtle.encrypt(
      { name: CIPHER_ALGORITHM, iv: toArrayBuffer(iv), tagLength: AES_TAG_BYTES * 8 },
      cryptoKey,
      toArrayBuffer(plaintext),
    );
    const ciphertext = new Uint8Array(sealed);
    const combined = new Uint8Array(iv.length + ciphertext.length);
    combined.set(iv, 0);
    combined.set(ciphertext, iv.length);
    return bytesToBase64(combined);
  },

  async decrypt(key: Uint8Array, payload: string): Promise<Uint8Array> {
    const subtle = globalThis.crypto.subtle;
    const combined = base64ToBytes(payload);
    const iv = combined.subarray(0, AES_IV_BYTES);
    const ciphertext = combined.subarray(AES_IV_BYTES);
    const cryptoKey = await subtle.importKey(RAW_KEY_FORMAT, toArrayBuffer(key), { name: CIPHER_ALGORITHM }, false, ['decrypt']);
    const plain = await subtle.decrypt(
      { name: CIPHER_ALGORITHM, iv: toArrayBuffer(iv), tagLength: AES_TAG_BYTES * 8 },
      cryptoKey,
      toArrayBuffer(ciphertext),
    );
    return new Uint8Array(plain);
  },
};

export const vaultCrypto = bindVaultCrypto(platform);
export const platformCrypto: VaultPlatformCrypto = platform;

export function isVaultAvailable(): boolean {
  return true;
}

export function __setQuickCryptoModuleForTests(module?: unknown): void {
  void module;
  // no-op on web (crypto.subtle is always available)
}

export * from './vaultCryptoCore';
