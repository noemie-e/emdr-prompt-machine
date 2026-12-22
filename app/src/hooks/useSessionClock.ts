import { useCallback, useEffect, useState } from 'react'
import { playChime } from '../engine/chimes'
import { createSessionClock } from '../engine/clock'
import type { ClockState, SessionClock } from '../engine/clock'
import { SESSION_BLOCKS } from '../engine/timeline'
import type { Block } from '../engine/timeline'

export interface SessionClockAPI {
  clock: SessionClock
  state: ClockState
  currentBlock: Block
  start(fromIndex?: number): void
  pause(): void
  resume(): void
  advance(): void  // for user-ended blocks
  stop(): void
}

export function useSessionClock(opts: { reviewMode?: boolean } = {}): SessionClockAPI {
  const [clock] = useState<SessionClock>(() => createSessionClock(opts))
  const [state, setState] = useState<ClockState>(() => clock.getState())

  useEffect(() => {
    const off = clock.on(event => {
      if (event.type === 'chime' && event.chime && !opts.reviewMode) {
        playChime(event.chime)
      }
      setState(clock.getState())
    })

    // Tick the state display
    let raf: number
    function tick() {
      setState(clock.getState())
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      off()
      cancelAnimationFrame(raf)
    }
  }, [clock, opts.reviewMode])

  const start = useCallback((fromIndex?: number) => clock.start(fromIndex), [clock])
  const pause = useCallback(() => clock.pause(), [clock])
  const resume = useCallback(() => clock.resume(), [clock])
  const advance = useCallback(() => clock.advanceManual(), [clock])
  const stop = useCallback(() => clock.stop(), [clock])

  return {
    clock,
    state,
    currentBlock: SESSION_BLOCKS[state.blockIndex] ?? SESSION_BLOCKS[0],
    start,
    pause,
    resume,
    advance,
    stop,
  }
}
