// Web Crypto: PBKDF2-SHA256 → AES-GCM-256. Key is non-extractable and lives only in memory.

export const KDF_ITERATIONS = 600_000

export interface Encrypted {
  iv: Uint8Array
  ct: ArrayBuffer
}

export function randomBytes(n: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(n))
}

export async function deriveKey(passcode: string, salt: Uint8Array, iterations = KDF_ITERATIONS): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passcode), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function encryptJSON(key: CryptoKey, value: unknown): Promise<Encrypted> {
  const iv = randomBytes(12)
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    new TextEncoder().encode(JSON.stringify(value)),
  )
  return { iv, ct }
}

// Throws if the key is wrong or data was tampered with (GCM auth tag).
export async function decryptJSON<T>(key: CryptoKey, enc: Encrypted): Promise<T> {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: enc.iv as BufferSource }, key, enc.ct)
  return JSON.parse(new TextDecoder().decode(pt)) as T
}
