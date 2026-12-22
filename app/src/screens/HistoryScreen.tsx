import { useEffect, useState } from 'react'
import { PageSheet } from '../components/PageSheet'
import { RATING_CYCLES, deliverCSV, formatDate, hasRatings, ratingsCSV } from '../lib/export'
import { deleteSaved, listSaved } from '../lib/store'
import type { SavedEntry } from '../lib/store'
import { W } from '../wording'

interface Props {
  onClose(): void
}

function Ratings({ s }: { s: SavedEntry }) {
  if (!hasRatings(s)) return <span className="history__muted">{W.historyNoRatings}</span>
  return (
    <span className="history__ratings">
      {RATING_CYCLES.map(c => (
        <span key={c} className="history__rating">{s.ratings![c] ?? W.historyRatingNone}</span>
      ))}
    </span>
  )
}

function pageCycles(s: SavedEntry): number[] {
  return RATING_CYCLES.filter(c => (s.pages?.[c] ?? '').trim() !== '' || (s.drawings?.[c]?.length ?? 0) > 0)
}

export function HistoryScreen({ onClose }: Props) {
  const [items, setItems] = useState<SavedEntry[] | null>(null)
  const [open, setOpen] = useState<SavedEntry | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [printing, setPrinting] = useState(false)

  useEffect(() => { listSaved().then(setItems, () => setItems([])) }, [])

  async function handleDelete() {
    if (!open) return
    await deleteSaved(open.id)
    setItems(xs => xs?.filter(x => x !== open) ?? null)
    setConfirmDelete(false)
    setOpen(null)
  }

  if (printing && items) return <PrintSummary sessions={items} onBack={() => setPrinting(false)} />

  if (open && confirmDelete) {
    return (
      <div className="screen screen--center">
        <p className="screen__prompt">{W.historyDeleteWarning}</p>
        <button className="btn btn--danger" onClick={handleDelete}>{W.historyDeleteConfirm}</button>
        <button className="btn btn--ghost" onClick={() => setConfirmDelete(false)}>{W.loginResetCancel}</button>
      </div>
    )
  }

  if (open) {
    const cycles = pageCycles(open)
    return (
      <div className="screen history">
        <h1 className="screen__title">{open.label}</h1>
        <p className="history__muted">{formatDate(open.date)}</p>
        <section className="history__section">
          <h2 className="history__heading">{W.historyRatings}</h2>
          <Ratings s={open} />
        </section>
        {cycles.length > 0 && (
          <section className="history__section">
            <h2 className="history__heading">{W.historyPages}</h2>
            {cycles.map(c => (
              <div key={c} className="history__page">
                {W.cycleLabel(c) && <span className="page-label">{W.cycleLabel(c)}</span>}
                <PageSheet text={open.pages?.[c] ?? ''} strokes={open.drawings?.[c] ?? []} />
              </div>
            ))}
          </section>
        )}
        <button className="btn btn--danger" onClick={() => setConfirmDelete(true)}>{W.historyDelete}</button>
        <button className="btn btn--primary" onClick={() => setOpen(null)}>{W.back}</button>
      </div>
    )
  }

  const exportable = items?.some(hasRatings) ?? false

  return (
    <div className="screen history">
      <h1 className="screen__title">{W.history}</h1>
      {items == null && <p className="history__muted">{W.historyLoading}</p>}
      {items?.length === 0 && <p className="screen__prompt">{W.historyEmpty}</p>}
      {items && items.length > 0 && (
        <ul className="history__list">
          {items.map((s, i) => (
            <li key={i}>
              <button
                className="history__item"
                onClick={() => setOpen(s)}
                aria-label={W.historyOpen(s.label, formatDate(s.date))}
              >
                <span className="history__label">{s.label}</span>
                <span className="history__muted">{formatDate(s.date)}</span>
                <Ratings s={s} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {exportable && (
        <>
          <button className="btn btn--secondary" onClick={() => setPrinting(true)}>{W.historyPrint}</button>
          <button className="btn btn--secondary" onClick={() => void deliverCSV(ratingsCSV(items!))}>{W.historyExport}</button>
          <p className="history__muted history__note">{W.historyExportNote}</p>
        </>
      )}
      <p className="history__muted history__note">{W.settingsBrowserNote}</p>
      <button className="btn btn--primary" onClick={onClose}>{W.back}</button>
    </div>
  )
}

// Ratings only, oldest first, plain black on white when printed.
function PrintSummary({ sessions, onBack }: { sessions: SavedEntry[]; onBack(): void }) {
  const [printedAt] = useState(() => Date.now())
  const rows = sessions.filter(hasRatings).sort((a, b) => a.date - b.date)
  return (
    <div className="screen print">
      <div className="print__sheet">
        <h1 className="screen__title">{W.printTitle}</h1>
        <p className="print__intro">{W.printIntro}</p>
        <table className="print__table">
          <thead>
            <tr>
              <th scope="col">{W.printDate}</th>
              <th scope="col">{W.printMemory}</th>
              {RATING_CYCLES.map(c => <th key={c} scope="col" className="print__num">{W.printRating(c)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => (
              <tr key={i}>
                <td className="print__date">{formatDate(s.date).split(' ').map((part, j) => <span key={j}>{part}</span>)}</td>
                <td>{s.label}</td>
                {RATING_CYCLES.map(c => <td key={c} className="print__num">{s.ratings![c] ?? W.historyRatingNone}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="print__generated">{W.printGenerated(formatDate(printedAt))}</p>
      </div>
      <div className="print__controls">
        <button className="btn btn--primary" onClick={() => window.print()}>{W.printButton}</button>
        <p className="history__muted history__note">{W.printSaveNote}</p>
        <button className="btn btn--ghost" onClick={onBack}>{W.back}</button>
      </div>
    </div>
  )
}
