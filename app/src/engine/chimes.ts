// Web Audio chimes. Three distinct tones.
// iOS requires AudioContext creation inside a user gesture — call unlock() on first tap.

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  if (!ctx) ctx = new AudioContext()
  return ctx
}

export async function unlock(): Promise<void> {
  const c = getCtx()
  if (!c) return
  if (c.state === 'suspended') await c.resume()
  // Play a silent buffer to satisfy iOS autoplay policy
  const buf = c.createBuffer(1, 1, 22050)
  const src = c.createBufferSource()
  src.buffer = buf
  src.connect(c.destination)
  src.start()
}

function tone(
  frequency: number,
  gainPeak: number,
  durationSecs: number,
  delayMs = 0,
): void {
  const c = getCtx()
  if (!c) return
  const t = c.currentTime + delayMs / 1000

  const osc = c.createOscillator()
  const gain = c.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(frequency, t)

  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(gainPeak, t + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, t + durationSecs)

  osc.connect(gain)
  gain.connect(c.destination)
  osc.start(t)
  osc.stop(t + durationSecs)
}

// Soft bell: single note, 1.2 s
export function playTransition(): void {
  tone(528, 0.3, 1.2)
}

// Warning: two-note cue, distinct from transition
export function playWarning(): void {
  tone(440, 0.25, 0.4)
  tone(528, 0.25, 0.4, 500)
}

// Start-of-tapping: slightly warmer, same length as transition
export function playStart(): void {
  tone(440, 0.3, 1.2)
}

export function playChime(kind: 'transition' | 'warning' | 'start'): void {
  if (kind === 'transition') playTransition()
  else if (kind === 'warning') playWarning()
  else playStart()
}
