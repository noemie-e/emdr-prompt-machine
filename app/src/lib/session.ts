import type { Stroke } from './ink'

// In-progress session data. Lives in memory only; wiped when the session ends unless saved.

export interface SessionData {
  label: string
  startedAt: number          // ms epoch
  pages: Record<number, string>          // cycle → text
  drawings: Record<number, Stroke[]>     // cycle → vector ink
  ratings: Record<number, number | null> // cycle → value, null = not set
}

export function newSession(label: string): SessionData {
  return { label, startedAt: Date.now(), pages: {}, drawings: {}, ratings: {} }
}

export interface SaveChoice {
  writing: boolean
  drawings: boolean
  ratings: boolean
}

export const NO_CHOICE: SaveChoice = { writing: false, drawings: false, ratings: false }

export function anyChosen(c: SaveChoice): boolean {
  return c.writing || c.drawings || c.ratings
}
