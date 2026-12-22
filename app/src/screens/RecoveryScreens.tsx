import { W } from '../wording'

export function RecoveryPermissionScreen({ onChoose }: { onChoose(enabled: boolean): void }) {
  return (
    <div className="screen screen--center">
      <p className="screen__prompt">{W.recoveryQuestion}</p>
      <button className="btn btn--primary" onClick={() => onChoose(true)}>{W.recoveryYes}</button>
      <button className="btn btn--secondary" onClick={() => onChoose(false)}>{W.recoveryNo}</button>
      <p className="screen__prompt screen__prompt--muted">{W.recoveryNote}</p>
    </div>
  )
}

export function ResumeScreen({ label, onResume, onDiscard }: { label: string; onResume(): void; onDiscard(): void }) {
  return (
    <div className="screen screen--center">
      <h1 className="screen__title">{W.resumeTitle}</h1>
      <p className="screen__prompt">{W.resumeBody(label)}</p>
      <button className="btn btn--primary" onClick={onResume}>{W.resumeButton}</button>
      <button className="btn btn--secondary" onClick={onDiscard}>{W.resumeDiscard}</button>
    </div>
  )
}
