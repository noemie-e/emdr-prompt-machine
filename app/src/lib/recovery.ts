// Temporary encrypted recovery copy of the running session.
// All ops run through one queue so a late write can never land after a clear.

import { decryptJSON, encryptJSON } from './crypto'
import type { Encrypted } from './crypto'
import { db } from './db'
import type { SessionData } from './session'
import { getKey } from './vault'

export interface RecoveryCopy {
  session: SessionData
  blockIndex: number
}

const KEY = 'current'
let queue: Promise<unknown> = Promise.resolve()
let epoch = 0 // bumped by clear; writes queued before a clear are dropped

function enqueue<T>(op: () => Promise<T>): Promise<T> {
  const next = queue.then(op, op)
  queue = next.catch(() => {})
  return next
}

export function writeRecovery(copy: RecoveryCopy): Promise<void> {
  const myEpoch = epoch
  return enqueue(async () => {
    if (myEpoch !== epoch) return
    await db.put('recovery', await encryptJSON(getKey(), copy), KEY)
  })
}

export function clearRecovery(): Promise<void> {
  epoch++
  return enqueue(() => db.delete('recovery', KEY))
}

export async function readRecovery(): Promise<RecoveryCopy | null> {
  const enc = await db.get<Encrypted>('recovery', KEY)
  if (!enc) return null
  try {
    return await decryptJSON<RecoveryCopy>(getKey(), enc)
  } catch {
    return null
  }
}
