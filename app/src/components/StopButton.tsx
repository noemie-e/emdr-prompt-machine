import { W } from '../wording'

interface Props {
  onStop(): void
}

export function StopButton({ onStop }: Props) {
  return (
    <button className="stop-btn" onClick={onStop} aria-label="Pause session">
      {W.stop}
    </button>
  )
}
