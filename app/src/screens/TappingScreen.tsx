import { StopButton } from '../components/StopButton'
import { Timer } from '../components/Timer'
import { W } from '../wording'

interface Props {
  isFirst: boolean
  isRegrounding: boolean
  remainingMs: number
  onStop(): void
}

export function TappingScreen({ isFirst, isRegrounding, remainingMs, onStop }: Props) {
  let instruction: string
  if (isRegrounding) instruction = W.tappingRegrounding
  else if (isFirst) instruction = W.tappingFirst
  else instruction = W.tappingLater

  return (
    <div className="screen screen--center">
      <p className="screen__prompt">{instruction}</p>
      <div className="screen__footer">
        <Timer remainingMs={remainingMs} />
        <StopButton onStop={onStop} />
      </div>
    </div>
  )
}
