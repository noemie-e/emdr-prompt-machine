import { W } from '../wording'
import { StopButton } from '../components/StopButton'

interface Props {
  onDone(): void
  onStop(): void
}

export function ReplayScreen({ onDone, onStop }: Props) {
  return (
    <div className="screen screen--center">
      <p className="screen__prompt">{W.replayInstruction}</p>
      <button className="btn btn--primary btn--large" onClick={onDone}>
        {W.replayDone}
      </button>
      <StopButton onStop={onStop} />
    </div>
  )
}
