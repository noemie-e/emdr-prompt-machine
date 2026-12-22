import { W } from '../wording'

interface Props {
  onClose(): void
}

export function OutsideHelpScreen({ onClose }: Props) {
  return (
    <div className="fullscreen-layer">
      <div className="screen screen--center">
        <h1 className="screen__title">{W.outsideHelpTitle}</h1>
        <p className="screen__prompt">{W.outsideHelpCrisis}</p>
        <p className="screen__prompt screen__prompt--muted">{W.outsideHelpGroup}</p>
        <button className="btn btn--primary" onClick={onClose}>{W.back}</button>
      </div>
    </div>
  )
}
