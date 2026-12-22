// Wall-clock session runner. Uses Date.now() so background tab throttling doesn't drift the timeline.

import { SESSION_BLOCKS } from './timeline'
import type { Block } from './timeline'

export type ChimeKind = 'transition' | 'warning' | 'start'

export interface ClockEvent {
  type: 'block-start' | 'block-end' | 'chime' | 'session-end'
  block?: Block
  blockIndex?: number
  chime?: ChimeKind
}

export type ClockListener = (event: ClockEvent) => void

export interface SessionClock {
  start(fromIndex?: number): void
  pause(): void
  resume(): void
  advanceManual(): void  // review mode only
  stop(): void
  getState(): ClockState
  on(listener: ClockListener): () => void
}

export interface ClockState {
  running: boolean
  paused: boolean
  blockIndex: number
  blockElapsedSecs: number
  blockRemainingMs: number
}

export function createSessionClock(opts: { reviewMode?: boolean } = {}): SessionClock {
  const listeners = new Set<ClockListener>()
  let blockIndex = 0
  let blockStartMs = 0
  let pausedAtMs: number | null = null
  let rafHandle: number | null = null
  let running = false
  let warned = false // warning chime fires once per block

  function emit(event: ClockEvent) {
    listeners.forEach(l => l(event))
  }

  function isTap(b: Block | undefined): boolean {
    return b?.kind === 'tapping' || b?.kind === 'regrounding-tap'
  }

  // End-of-block chime, skipped when the next block is a tap (its start chime marks the boundary)
  function endChime(block: Block) {
    if (!isTap(SESSION_BLOCKS[blockIndex + 1])) emit({ type: 'chime', block, chime: 'transition' })
  }

  function currentBlock(): Block {
    return SESSION_BLOCKS[blockIndex]
  }

  function elapsedMs(): number {
    if (!running) return 0
    const now = pausedAtMs ?? Date.now()
    return now - blockStartMs
  }

  function startBlock(index: number) {
    blockIndex = index
    blockStartMs = Date.now()
    warned = false
    const block = SESSION_BLOCKS[index]
    emit({ type: 'block-start', block, blockIndex: index })
    // Tapping gets its own start chime; it replaces the previous block's end chime (one chime per boundary)
    if (isTap(block)) emit({ type: 'chime', block, chime: 'start' })
    if (!opts.reviewMode) tick()
  }

  function tick() {
    if (rafHandle !== null) cancelAnimationFrame(rafHandle)
    rafHandle = requestAnimationFrame(() => {
      if (!running || pausedAtMs !== null) return
      const block = currentBlock()
      if (block.durationSecs == null) return // user-ended block

      const elapsed = elapsedMs()
      const durationMs = block.durationSecs * 1000

      // Warning chime
      if (block.warningAtSecs != null) {
        const warnMs = block.warningAtSecs * 1000
        if (!warned && elapsed >= warnMs) {
          warned = true
          emit({ type: 'chime', block, chime: 'warning' })
        }
      }

      if (elapsed >= durationMs) {
        endChime(block)
        advanceBlock()
      } else {
        tick()
      }
    })
  }

  function advanceBlock() {
    const nextIndex = blockIndex + 1
    if (nextIndex >= SESSION_BLOCKS.length) {
      running = false
      emit({ type: 'session-end' })
    } else {
      startBlock(nextIndex)
    }
  }

  return {
    start(fromIndex = 0) {
      running = true
      pausedAtMs = null
      startBlock(fromIndex)
    },

    pause() {
      if (!running || pausedAtMs !== null) return
      pausedAtMs = Date.now()
      if (rafHandle !== null) { cancelAnimationFrame(rafHandle); rafHandle = null }
    },

    resume() {
      if (!running || pausedAtMs === null) return
      const pauseDuration = Date.now() - pausedAtMs
      blockStartMs += pauseDuration
      pausedAtMs = null
      tick()
    },

    // User-ended blocks (naming, replay) or review mode manual advance
    advanceManual() {
      const block = currentBlock()
      if (block.durationSecs == null || opts.reviewMode) {
        endChime(block)
        advanceBlock()
      }
    },

    stop() {
      running = false
      pausedAtMs = null
      if (rafHandle !== null) { cancelAnimationFrame(rafHandle); rafHandle = null }
    },

    getState(): ClockState {
      const block = currentBlock()
      const elapsed = elapsedMs() / 1000
      const remaining = block.durationSecs != null
        ? Math.max(0, block.durationSecs * 1000 - elapsedMs())
        : 0
      return {
        running,
        paused: pausedAtMs !== null,
        blockIndex,
        blockElapsedSecs: elapsed,
        blockRemainingMs: remaining,
      }
    },

    on(listener: ClockListener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
