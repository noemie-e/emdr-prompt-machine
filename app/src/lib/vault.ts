// Passcode, in-memory key, and preferences.

import { decryptJSON, deriveKey, encryptJSON, KDF_ITERATIONS, randomBytes } from './crypto'
import type { Encrypted } from './crypto'
import { db, destroyDatabase } from './db'

interface PasscodeMeta {
  salt: Uint8Array
  iterations: number
  verifier: Encrypted // encrypts VERIFIER_VALUE; decrypting it proves the passcode
}

export type Theme = 'dark' | 'light'

export interface Prefs {
  recoveryEnabled: boolean
  theme: Theme
}

const DEFAULT_PREFS: Prefs = { recoveryEnabled: false, theme: 'dark' }

const VERIFIER_VALUE = 'emdr-ok'
export const MIN_PASSCODE_LENGTH = 6

let key: CryptoKey | null = null

export function getKey(): CryptoKey {
  if (!key) throw new Error('Locked')
  return key
}

export async function hasPasscode(): Promise<boolean> {
  return (await db.get<PasscodeMeta>('meta', 'passcode')) != null
}

export async function setPasscode(passcode: string): Promise<void> {
  const salt = randomBytes(16)
  const k = await deriveKey(passcode, salt)
  const verifier = await encryptJSON(k, VERIFIER_VALUE)
  await db.put('meta', { salt, iterations: KDF_ITERATIONS, verifier } satisfies PasscodeMeta, 'passcode')
  key = k
}

export async function unlock(passcode: string): Promise<boolean> {
  const meta = await db.get<PasscodeMeta>('meta', 'passcode')
  if (!meta) return false
  const k = await deriveKey(passcode, meta.salt, meta.iterations)
  try {
    if ((await decryptJSON<string>(k, meta.verifier)) !== VERIFIER_VALUE) return false
  } catch {
    return false
  }
  key = k
  return true
}

export function lock(): void {
  key = null
}

// Delete everything / passcode reset. Immediate and permanent.
export async function wipeEverything(): Promise<void> {
  key = null
  await destroyDatabase()
}

// Preferences aren't sensitive; stored plain.
export async function getPrefs(): Promise<Prefs> {
  return { ...DEFAULT_PREFS, ...(await db.get<Partial<Prefs>>('meta', 'prefs')) }
}

export async function setPrefs(p: Partial<Prefs>): Promise<Prefs> {
  const next = { ...(await getPrefs()), ...p }
  await db.put('meta', next, 'prefs')
  return next
}
