// Vector ink. Coordinates and widths are normalized by page width, so a page
// renders identically at any size (editor, thumbnail, full view).

export type InkTool = 'pen' | 'eraser'
export type InkColor = 'ink1' | 'ink2' // resolved from CSS vars at render → theme-aware

export interface Stroke {
  tool: InkTool
  color: InkColor
  width: number   // fraction of page width
  pts: number[]   // flat [x0, y0, x1, y1, …], fractions of page width
}

export const PEN_WIDTH = 0.008
export const ERASER_WIDTH = 0.05

function resolveColor(el: Element, c: InkColor): string {
  return getComputedStyle(el).getPropertyValue(`--${c}`).trim() || '#888'
}

export function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, cssWidth: number, el: Element): void {
  if (s.pts.length < 2) return
  const k = cssWidth
  ctx.save()
  ctx.globalCompositeOperation = s.tool === 'eraser' ? 'destination-out' : 'source-over'
  ctx.strokeStyle = s.tool === 'eraser' ? '#000' : resolveColor(el, s.color)
  ctx.fillStyle = ctx.strokeStyle
  ctx.lineWidth = s.width * k
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (s.pts.length === 2) {
    // single tap → dot
    ctx.beginPath()
    ctx.arc(s.pts[0] * k, s.pts[1] * k, (s.width * k) / 2, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.beginPath()
    ctx.moveTo(s.pts[0] * k, s.pts[1] * k)
    for (let i = 2; i < s.pts.length; i += 2) ctx.lineTo(s.pts[i] * k, s.pts[i + 1] * k)
    ctx.stroke()
  }
  ctx.restore()
}

// Size canvas backing store to its CSS box × devicePixelRatio and redraw all strokes.
export function renderInk(canvas: HTMLCanvasElement, strokes: Stroke[]): CanvasRenderingContext2D | null {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const dpr = window.devicePixelRatio || 1
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  strokes.forEach(s => drawStroke(ctx, s, w, canvas))
  return ctx
}

// Lowest point reached by ink, as a fraction of width (for sizing the full view).
export function inkBottom(strokes: Stroke[]): number {
  let max = 0
  for (const s of strokes) for (let i = 1; i < s.pts.length; i += 2) max = Math.max(max, s.pts[i] + s.width)
  return max
}
