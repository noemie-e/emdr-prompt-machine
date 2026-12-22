import { useState } from 'react'
import { unlock, playTransition } from '../engine/chimes'
import { W } from '../wording'

interface Props {
  onBegin(label: string): void
  onSettings(): void
  onHistory(): void
}

export function NamingScreen({ onBegin, onSettings, onHistory }: Props) {
  const [label, setLabel] = useState('')

  function handleBegin() {
    unlock().catch(() => {}) // best-effort; session proceeds regardless
    onBegin(label.trim())
  }

  function handleTestChime() {
    unlock().then(() => playTransition()).catch(() => {})
  }

  return (
    <div className="screen screen--center">
      <p className="screen__prompt">{W.namingPrompt}</p>
      <input
        className="naming-input"
        type="text"
        maxLength={60}
        value={label}
        onChange={e => setLabel(e.target.value)}
        placeholder={W.namingPlaceholder}
        autoFocus
      />
      <button
        className="btn btn--primary"
        disabled={label.trim().length === 0}
        onClick={handleBegin}
      >
        {W.namingBegin}
      </button>
      <button className="btn btn--ghost" onClick={handleTestChime}>
        {W.namingTestChime}
      </button>
      <button className="btn btn--ghost naming__settings" onClick={onHistory}>
        {W.history}
      </button>
      <button className="btn btn--ghost naming__settings" onClick={onSettings}>
        {W.settings}
      </button>
    </div>
  )
}
