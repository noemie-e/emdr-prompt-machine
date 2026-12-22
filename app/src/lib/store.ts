// Saved sessions, encrypted with the passcode key in IndexedDB.

import { decryptJSON, encryptJSON } from './crypto'
import type { Encrypted } from './crypto'
import { db } from './db'
import type { Stroke } from './ink'
import { anyChosen } from './session'
import type { SaveChoice, SessionData } from './session'
import { getKey } from './vault'

export interface SavedSession {
  label: string            // kept only because something was saved
  date: number
  pages?: Record<number, string>
  drawings?: Record<number, Stroke[]>
  ratings?: Record<number, number | null>
}

export async function saveSession(data: SessionData, choice: SaveChoice): Promise<void> {
  if (!anyChosen(choice)) return
  const record: SavedSession = {
    label: data.label,
    date: data.startedAt,
    ...(choice.writing && { pages: data.pages }),
    ...(choice.drawings && { drawings: data.drawings }),
    ...(choice.ratings && { ratings: data.ratings }),
  }
  await db.put('sessions', await encryptJSON(getKey(), record))
}

export interface SavedEntry extends SavedSession {
  id: IDBValidKey
}

// Newest first. A record that fails to decrypt is skipped rather than blocking the list.
export async function listSaved(): Promise<SavedEntry[]> {
  const key = getKey()
  const rows = await db.entries<Encrypted>('sessions')
  const results = await Promise.allSettled(
    rows.map(async r => ({ id: r.key, ...(await decryptJSON<SavedSession>(key, r.value)) })),
  )
  return results
    .flatMap(r => (r.status === 'fulfilled' ? [r.value] : []))
    .sort((a, b) => b.date - a.date)
}

export async function deleteSaved(id: IDBValidKey): Promise<void> {
  await db.delete('sessions', id)
}
