// Fixed session timeline. All durations in seconds.
// Wall-clock driven: each block stores its absolute start time once the session begins.

export type BlockKind =
  | 'naming'
  | 'replay'
  | 'page'
  | 'rating'
  | 'tapping'
  | 'breath'
  | 'regrounding-tap'
  | 'regrounding-breath'

export interface Block {
  id: string
  kind: BlockKind
  cycle: number   // 1–5 for page/rating, 1–4 for tap/breath, 0 for regrounding
  durationSecs: number | null  // null = user-ended (replay)
  // Chimes fired during this block (seconds from block start)
  warningAtSecs?: number  // distinct warning chime
}

function tap(cycle: number, index: number): Block {
  return { id: `tap-c${cycle}-${index}`, kind: 'tapping', cycle, durationSecs: 60 }
}

function breath(cycle: number, index: number): Block {
  return { id: `breath-c${cycle}-${index}`, kind: 'breath', cycle, durationSecs: 10 }
}

function page(cycle: number): Block {
  return {
    id: `page-c${cycle}`,
    kind: 'page',
    cycle,
    durationSecs: 300,
    warningAtSecs: 240, // 4:00 warning
  }
}

function rating(cycle: number): Block {
  return { id: `rating-c${cycle}`, kind: 'rating', cycle, durationSecs: 45 }
}

// One cycle: page → rating → tap → breath → tap → breath → tap
function cycle(n: number): Block[] {
  return [
    page(n),
    rating(n),
    tap(n, 1), breath(n, 1),
    tap(n, 2), breath(n, 2),
    tap(n, 3),
  ]
}

// Cycle 5: page → rating only (no tapping)
function cycle5(): Block[] {
  return [page(5), rating(5)]
}

export const SESSION_BLOCKS: Block[] = [
  { id: 'naming', kind: 'naming', cycle: 0, durationSecs: null },
  { id: 'replay', kind: 'replay', cycle: 0, durationSecs: null },
  ...cycle(1),
  ...cycle(2),
  ...cycle(3),
  ...cycle(4),
  ...cycle5(),
  { id: 'regrounding-tap-1', kind: 'regrounding-tap', cycle: 0, durationSecs: 60 },
  { id: 'regrounding-breath-1', kind: 'regrounding-breath', cycle: 0, durationSecs: 10 },
  { id: 'regrounding-tap-2', kind: 'regrounding-tap', cycle: 0, durationSecs: 60 },
]

export function totalTimedSecs(): number {
  return SESSION_BLOCKS.reduce((acc, b) => acc + (b.durationSecs ?? 0), 0)
}
