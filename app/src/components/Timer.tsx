interface Props {
  remainingMs: number
}

export function Timer({ remainingMs }: Props) {
  const totalSecs = Math.ceil(remainingMs / 1000)
  const mins = Math.floor(totalSecs / 60)
  const secs = totalSecs % 60
  const display = `${mins}:${String(secs).padStart(2, '0')}`
  return <span className="timer" aria-live="off">{display}</span>
}
