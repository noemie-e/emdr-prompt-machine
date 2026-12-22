import { W } from '../wording'

export function FirstRunScreen({ onContinue }: { onContinue(): void }) {
  return (
    <div className="screen screen--center">
      <h1 className="screen__title">{W.firstRunTitle}</h1>
      <div className="first-run__body">
        {W.firstRunBody.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}
      </div>
      <button className="btn btn--primary" onClick={onContinue}>{W.firstRunConfirm}</button>
    </div>
  )
}
