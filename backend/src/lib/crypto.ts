/**
 * Cross-runtime crypto helpers (Cloudflare Workers WebCrypto + Node 22).
 *
 * Cloudflare Workers production WebCrypto caps PBKDF2 iterations at 100,000.
 * New password hashes always use 100,000 iterations (`pbkdf2_sha256$100000$...`).
 * In Node.js runtime, legacy hashes with >100,000 iterations (e.g. 200,000 from Python)
 * are verified transparently via dynamic `node:crypto` fallback.
 */
export const PBKDF2_ITERATIONS = 100_000;
const CF_MAX_PBKDF2_ITERATIONS = 100_000;

const encoder = new TextEncoder();

export function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

export function hexToBytes(hex: string): Uint8Array | null {
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function constantTimeEqualStr(a: string, b: string): boolean {
  return constantTimeEqual(encoder.encode(a), encoder.encode(b));
}

export function randomBytes(len: number): Uint8Array {
  const buf = new Uint8Array(len);
  crypto.getRandomValues(buf);
  return buf;
}

export function randomHex(byteLen: number): string {
  return bytesToHex(randomBytes(byteLen));
}

export function randomTokenUrlSafe(byteLen = 24): string {
  const bytes = randomBytes(byteLen);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(text));
  return bytesToHex(new Uint8Array(digest));
}

export async function hashToken(rawToken: string): Promise<string> {
  return `sha256:${await sha256Hex(String(rawToken || ''))}`;
}

export async function hashPin(pin: string): Promise<string> {
  // Keeps compatibility with existing Python `family_edu_pin:` hash format
  return `sha256:${await sha256Hex(`family_edu_pin:${pin}`)}`;
}

async function derivePbkdf2WebCrypto(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: salt as BufferSource,
      iterations,
    },
    keyMaterial,
    256,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const dk = await derivePbkdf2WebCrypto(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(dk)}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!password || !storedHash) return false;
  const parts = String(storedHash).split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iters = Number(parts[1]);
  if (!Number.isInteger(iters) || iters <= 0) return false;
  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  if (!salt || !expected) return false;

  if (iters <= CF_MAX_PBKDF2_ITERATIONS) {
    const dk = await derivePbkdf2WebCrypto(password, salt, iters);
    return constantTimeEqual(dk, expected);
  }

  // Fallback for legacy >100k hashes (e.g. 200k Python hashes) when running on Node.js
  try {
    const isNode = typeof process !== 'undefined' && Boolean(process.versions?.node);
    if (!isNode) return false;
    const nodeCrypto = await import('node:crypto');
    const dk = nodeCrypto.pbkdf2Sync(password, salt, iters, expected.length, 'sha256');
    return constantTimeEqual(new Uint8Array(dk), expected);
  } catch {
    return false;
  }
}
