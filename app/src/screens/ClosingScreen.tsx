import { useState } from 'react'
import { NO_CHOICE, anyChosen } from '../lib/session'
import type { SaveChoice } from '../lib/session'
import { W } from '../wording'

interface Props {
  onSave(choice: SaveChoice): void   // called for both save and discard (discard = NO_CHOICE)
  onSettle(): void
  onOutsideHelp(): void
  onFinish(): void
  initialStep?: 'choose' | 'quiet'
}

const OPTIONS: { key: keyof SaveChoice; label: string }[] = [
  { key: 'writing', label: W.closingSaveWriting },
  { key: 'drawings', label: W.closingSaveDrawings },
  { key: 'ratings', label: W.closingSaveRatings },
]

export function ClosingScreen({ onSave, onSettle, onOutsideHelp, onFinish, initialStep = 'choose' }: Props) {
  const [step, setStep] = useState<'choose' | 'quiet'>(initialStep)
  const [choice, setChoice] = useState<SaveChoice>(NO_CHOICE)

  function commit(c: SaveChoice) {
    onSave(c)
    setStep('quiet')
  }

  if (step === 'choose') {
    return (
      <div className="screen screen--center">
        <p className="screen__prompt">{W.closingQuestion}</p>
        <div className="closing__options">
          {OPTIONS.map(o => (
            <button
              key={o.key}
              type="button"
              role="switch"
              aria-checked={choice[o.key]}
              className={`closing__toggle ${choice[o.key] ? 'is-on' : ''}`}
              onClick={() => setChoice({ ...choice, [o.key]: !choice[o.key] })}
            >
              <span>{o.label}</span>
              <span className="closing__toggle-state">{choice[o.key] ? W.yes : W.no}</span>
            </button>
          ))}
        </div>
        <button className="btn btn--primary" disabled={!anyChosen(choice)} onClick={() => commit(choice)}>
          {W.closingSave}
        </button>
        <button className="btn btn--ghost" onClick={() => commit(NO_CHOICE)}>
          {W.closingDiscard}
        </button>
      </div>
    )
  }

  return (
    <div className="screen screen--center">
      <p className="screen__prompt">{W.closingQuiet}</p>
      <button className="btn btn--secondary" onClick={onSettle}>{W.stopSettle}</button>
      <button className="btn btn--ghost" onClick={onOutsideHelp}>{W.stopOutsideHelp}</button>
      <button className="btn btn--primary" onClick={onFinish}>{W.closingFinish}</button>
    </div>
  )
}
