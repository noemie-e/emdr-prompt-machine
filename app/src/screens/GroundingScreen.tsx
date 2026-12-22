import { useEffect, useState } from 'react'
import { W } from '../wording'

interface Props {
  onDone(): void
  onOutsideHelp(): void
}

const STEPS = [W.groundingStep1, W.groundingStep2, W.groundingStep3, W.groundingStep4]
const BREATH_STEP = 2
const IN_SECS = 4
const OUT_SECS = 6
const BREATHS = 6

// Breath pacer: 6 breaths, in 4 / out 6. Wall-clock based so throttling doesn't drift it.
function BreathPacer() {
  const [startMs] = useState(() => Date.now())
  const [now, setNow] = useState(startMs)
  const [mounted, setMounted] = useState(false) // first frame small, so breath 1 grows

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true))
    const id = setInterval(() => setNow(Date.now()), 200)
    return () => { cancelAnimationFrame(raf); clearInterval(id) }
  }, [])

  const cycle = IN_SECS + OUT_SECS
  const elapsed = (now - startMs) / 1000
  const breath = Math.floor(elapsed / cycle) + 1
  if (breath > BREATHS) {
    return <p className="grounding__breath-label">{W.groundingBreathsDone}</p>
  }
  const inPhase = elapsed % cycle < IN_SECS
  const phaseElapsed = inPhase ? elapsed % cycle : (elapsed % cycle) - IN_SECS
  const count = Math.min(Math.floor(phaseElapsed) + 1, inPhase ? IN_SECS : OUT_SECS)

  return (
    <div className="grounding__breath">
      <div
        className={`grounding__circle ${inPhase && mounted ? 'is-in' : 'is-out'}`}
        style={{ transitionDuration: `${inPhase ? IN_SECS : OUT_SECS}s` }}
        aria-hidden
      />
      <p className="grounding__breath-label">
        {inPhase ? W.groundingBreatheIn : W.groundingBreatheOut} · {count}
      </p>
      <p className="grounding__breath-count">{W.groundingBreathCount(breath)}</p>
    </div>
  )
}

export function GroundingScreen({ onDone, onOutsideHelp }: Props) {
  const [step, setStep] = useState(0)
  const last = step === STEPS.length - 1

  return (
    <div className="fullscreen-layer">
      <div className="screen screen--center">
        <p className="grounding__progress">{W.groundingTitle} · {step + 1} / {STEPS.length}</p>
        <p className="screen__prompt">{STEPS[step]}</p>
        {step === BREATH_STEP && <BreathPacer key={step} />}
        <div className="grounding__nav">
          {step > 0 && (
            <button className="btn btn--ghost" onClick={() => setStep(step - 1)}>{W.back}</button>
          )}
          <button
            className="btn btn--primary"
            onClick={() => (last ? onDone() : setStep(step + 1))}
          >
            {last ? W.groundingDone : W.next}
          </button>
        </div>
        <button className="btn btn--ghost grounding__help" onClick={onOutsideHelp}>
          {W.stopOutsideHelp}
        </button>
      </div>
    </div>
  )
}
