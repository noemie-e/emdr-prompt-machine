// Ratings export: ratings only, never pages. CSV a clinician can open in any spreadsheet.

import type { SavedSession } from './store'

export const RATING_CYCLES = [1, 2, 3, 4, 5]

function pad(n: number) { return String(n).padStart(2, '0') }

export function formatDate(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// Quote every text cell; neutralize spreadsheet formulas in user text.
function cell(s: string): string {
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return `"${safe.replace(/"/g, '""')}"`
}

export function hasRatings(s: SavedSession): boolean {
  return s.ratings != null && RATING_CYCLES.some(c => s.ratings![c] != null)
}

// Oldest first, so the file reads as a timeline.
export function ratingsCSV(sessions: SavedSession[]): string {
  const rows = sessions
    .filter(hasRatings)
    .sort((a, b) => a.date - b.date)
    .map(s => [
      cell(formatDate(s.date)),
      cell(s.label),
      ...RATING_CYCLES.map(c => (s.ratings![c] == null ? '' : String(s.ratings![c]))),
    ].join(','))
  const header = ['Date', 'Memory', ...RATING_CYCLES.map(c => `Rating ${c}`)].join(',')
  return [header, ...rows].join('\r\n') + '\r\n'
}

// Share sheet where files can be shared (mobile), otherwise a download.
export async function deliverCSV(csv: string): Promise<void> {
  const d = new Date()
  const name = `ratings-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.csv`
  const file = new File([csv], name, { type: 'text/csv' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return // user closed the sheet
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
