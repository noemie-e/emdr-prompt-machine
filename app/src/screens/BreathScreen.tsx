import { StopButton } from '../components/StopButton'
import { PageSheet } from '../components/PageSheet'
import { Timer } from '../components/Timer'
import type { Stroke } from '../lib/ink'
import { W } from '../wording'

interface Props {
  isRegrounding: boolean
  page?: { text: string; strokes: Stroke[] } // this cycle's page, read-only
  remainingMs: number
  onStop(): void
}

export function BreathScreen({ isRegrounding, page, remainingMs, onStop }: Props) {
  const showPage = !isRegrounding && page && (page.text || page.strokes.length > 0)
  return (
    <div className={`screen ${showPage ? 'screen--breath-page' : 'screen--center'}`}>
      <p className="screen__prompt">{isRegrounding ? W.breathRegrounding : W.breathInstruction}</p>
      {showPage && (
        <div className="breath-page" aria-label={W.breathPageLabel}>
          <PageSheet text={page.text} strokes={page.strokes} />
        </div>
      )}
      <div className="screen__footer">
        <Timer remainingMs={remainingMs} />
        <StopButton onStop={onStop} />
      </div>
    </div>
  )
}
