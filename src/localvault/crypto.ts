/**
 * LocalVault Crypto Engine
 * Powered by Web Crypto API (SubtleCrypto)
 * - PBKDF2 for password hashing & key derivation (100,000 iterations, SHA-256)
 * - AES-256-GCM for encrypted exports, data protection, and account transfer bundles
 * - crypto.getRandomValues for secure IDs
 */

const PBKDF2_ITERATIONS = 100000;

export interface EncryptedDataPackage {
  ciphertext: string; // base64
  iv: string; // base64 (12 bytes)
  salt: string; // base64 (16 bytes)
  version: number;
}

// Convert ArrayBuffer to Base64
export function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Convert Base64 to ArrayBuffer
export function base64ToBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// Generate random Salt
export function generateSalt(length = 16): string {
  const array = new Uint8Array(length);
  window.crypto.getRandomValues(array);
  return bufferToBase64(array.buffer);
}

// Generate random IV
export function generateIV(length = 12): Uint8Array {
  const iv = new Uint8Array(length);
  window.crypto.getRandomValues(iv);
  return iv;
}

/**
 * Hash password with PBKDF2
 */
export async function hashPassword(password: string, saltBase64: string): Promise<string> {
  const enc = new TextEncoder();
  const salt = base64ToBuffer(saltBase64);

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );

  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return bufferToBase64(derivedBits);
}

/**
 * Constant-time string equality comparison to resist timing side-channels
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

/**
 * Verify password against salt and stored hash using constant-time equality
 */
export async function verifyPassword(password: string, salt: string, storedHash: string): Promise<boolean> {
  const computedHash = await hashPassword(password, salt);
  return constantTimeEqual(computedHash, storedHash);
}

/**
 * Derive AES-256-GCM CryptoKey from password and salt
 */
async function deriveAesKey(password: string, saltBuffer: ArrayBuffer): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt arbitrary object/string with AES-256-GCM
 */
export async function encryptData(data: any, password: string): Promise<EncryptedDataPackage> {
  const enc = new TextEncoder();
  const rawString = typeof data === 'string' ? data : JSON.stringify(data);
  const dataBytes = enc.encode(rawString);

  const saltBytes = new Uint8Array(16);
  window.crypto.getRandomValues(saltBytes);

  const iv = new Uint8Array(new ArrayBuffer(12));
  window.crypto.getRandomValues(iv);
  const aesKey = await deriveAesKey(password, saltBytes.buffer as ArrayBuffer);

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    dataBytes
  );

  return {
    ciphertext: bufferToBase64(encryptedBuffer),
    iv: bufferToBase64(iv.buffer as ArrayBuffer),
    salt: bufferToBase64(saltBytes.buffer as ArrayBuffer),
    version: 1,
  };
}

/**
 * Decrypt AES-256-GCM package with password
 */
export async function decryptData<T = any>(pkg: EncryptedDataPackage, password: string): Promise<T> {
  const saltBuffer = base64ToBuffer(pkg.salt);
  const ivBuffer = base64ToBuffer(pkg.iv);
  const cipherBuffer = base64ToBuffer(pkg.ciphertext);

  const aesKey = await deriveAesKey(password, saltBuffer);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(ivBuffer) },
    aesKey,
    cipherBuffer
  );

  const dec = new TextDecoder();
  const jsonStr = dec.decode(decryptedBuffer);
  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    return jsonStr as unknown as T;
  }
}

/**
 * Generate Permanent Account ID
 * Format: LV-XXXX-XXXX (e.g. LV-82K9-XP41)
 * Used as contact ID for chatting
 */
export function generateAccountId(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let p1 = '';
  let p2 = '';
  const rand = new Uint8Array(8);
  window.crypto.getRandomValues(rand);
  for (let i = 0; i < 4; i++) p1 += chars.charAt(rand[i] % chars.length);
  for (let i = 4; i < 8; i++) p2 += chars.charAt(rand[i] % chars.length);
  return `LV-${p1}-${p2}`;
}

/**
 * Generate Device ID
 * Format: DEV-XXXXXX (e.g. DEV-7F2A91)
 * Changes on new device migration
 */
export function generateDeviceId(): string {
  const chars = '0123456789ABCDEF';
  let hex = '';
  const rand = new Uint8Array(6);
  window.crypto.getRandomValues(rand);
  for (let i = 0; i < 6; i++) hex += chars.charAt(rand[i] % chars.length);
  return `DEV-${hex}`;
}

/**
 * Generate One-Time Transfer ID
 * Format: TRF-XXXX-XXXX
 * Specific temporary ID for transfer session only!
 */
export function generateTransferId(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let p1 = '';
  let p2 = '';
  const rand = new Uint8Array(8);
  window.crypto.getRandomValues(rand);
  for (let i = 0; i < 4; i++) p1 += chars.charAt(rand[i] % chars.length);
  for (let i = 4; i < 8; i++) p2 += chars.charAt(rand[i] % chars.length);
  return `TRF-${p1}-${p2}`;
}

/**
 * Generate 24-character Master Recovery Key
 */
export function generateRecoveryKey(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let key = '';
  const rand = new Uint8Array(24);
  window.crypto.getRandomValues(rand);
  for (let i = 0; i < 24; i++) {
    if (i > 0 && i % 6 === 0) key += '-';
    key += chars.charAt(rand[i] % chars.length);
  }
  return key;
}
