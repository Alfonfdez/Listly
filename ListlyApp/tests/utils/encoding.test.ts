import { describe, expect, it } from 'vitest';
import {
  base64ToBytes,
  bytesToBase64,
  bytesToHex,
  utf8Decode,
  utf8Encode,
  webCryptoHashName,
} from '../../src/utils/encoding';

describe('encoding', () => {
  it('round-trips bytes through base64', () => {
    const bytes = new Uint8Array([0, 1, 2, 253, 254, 255, 128, 64]);
    expect(Array.from(base64ToBytes(bytesToBase64(bytes)))).toEqual(Array.from(bytes));
  });

  it('round-trips unicode strings through UTF-8', () => {
    const text = 'Café ☕ àçã — 🥛 emoji';
    expect(utf8Decode(utf8Encode(text))).toBe(text);
  });

  it('formats bytes as lowercase two-digit hex', () => {
    expect(bytesToHex(new Uint8Array([0, 15, 16, 255]))).toBe('000f10ff');
  });

  it('normalises Web Crypto digest names with a SHA-256 fallback', () => {
    expect(webCryptoHashName('sha-256')).toBe('SHA-256');
    expect(webCryptoHashName('SHA-384')).toBe('SHA-384');
    expect(webCryptoHashName('sha512')).toBe('SHA-512');
    expect(webCryptoHashName('md5')).toBe('SHA-256');
  });
});
