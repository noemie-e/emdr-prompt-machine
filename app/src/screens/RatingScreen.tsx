import { StopButton } from '../components/StopButton'
import { Timer } from '../components/Timer'
import { W } from '../wording'

interface Props {
  value: number | null
  onChange(value: number | null): void
  remainingMs: number
  onStop(): void
}

const STEP = 0.25
const MIN = 0
const MAX = 10

export function RatingScreen({ value, onChange: setValue, remainingMs, onStop }: Props) {
  function nudge(delta: number) {
    const base = value ?? 5
    setValue(Math.min(MAX, Math.max(MIN, Math.round((base + delta) / STEP) * STEP)))
  }

  function handleType(raw: string) {
    const n = parseFloat(raw)
    // value shown = value saved, up to two decimals
    if (!Number.isNaN(n) && n >= MIN && n <= MAX) setValue(Math.round(n * 100) / 100)
    else if (raw === '' || raw === '-') setValue(null)
  }

  return (
    <div className="screen screen--center">
      <p className="screen__prompt">{W.ratingQuestion}</p>
      <div className="rating-scale-labels">
        <span>{W.ratingScaleLow}</span>
        <span>{W.ratingScaleHigh}</span>
      </div>
      <div className="rating-control">
        <button
          className="btn btn--nudge"
          onClick={() => nudge(-STEP)}
          aria-label="Decrease by 0.25"
        >−</button>
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={STEP}
          value={value ?? 5}
          className={value == null ? 'slider slider--unset' : 'slider'}
          onChange={e => setValue(parseFloat(e.target.value))}
          aria-label="Disturbance rating"
        />
        <button
          className="btn btn--nudge"
          onClick={() => nudge(STEP)}
          aria-label="Increase by 0.25"
        >+</button>
      </div>
      <div className="rating-value">
        {value == null ? (
          <span className="rating-value--unset">{W.ratingNotSet}</span>
        ) : (
          <input
            type="number"
            className="rating-value__input"
            min={MIN}
            max={MAX}
            step={STEP}
            value={value}
            onChange={e => handleType(e.target.value)}
            aria-label="Exact rating value"
          />
        )}
      </div>
      <div className="screen__footer">
        <Timer remainingMs={remainingMs} />
        <StopButton onStop={onStop} />
      </div>
    </div>
  )
}
