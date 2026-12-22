import { W } from '../wording'

interface Props {
  onResume(): void
  onSettle(): void
  onEnd(): void
  onOutsideHelp(): void
}

export function StopOverlay({ onResume, onSettle, onEnd, onOutsideHelp }: Props) {
  return (
    <div className="stop-overlay">
      <div className="stop-overlay__inner">
        <button className="btn btn--primary" onClick={onResume}>{W.stopResume}</button>
        <button className="btn btn--secondary" onClick={onSettle}>{W.stopSettle}</button>
        <button className="btn btn--danger" onClick={onEnd}>{W.stopEnd}</button>
        <button className="btn btn--ghost" onClick={onOutsideHelp}>{W.stopOutsideHelp}</button>
      </div>
    </div>
  )
}
