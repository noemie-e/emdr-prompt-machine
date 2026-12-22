import { useEffect, useLayoutEffect, useRef } from 'react'
import type { PointerEvent as RPointerEvent } from 'react'
import { drawStroke, ERASER_WIDTH, PEN_WIDTH, renderInk } from '../lib/ink'
import type { InkColor, InkTool, Stroke } from '../lib/ink'

interface Props {
  strokes: Stroke[]
  onStrokesChange(strokes: Stroke[]): void
  tool: InkTool | null   // null = writing mode; canvas lets pointer events through
  color: InkColor
}

export function InkCanvas({ strokes, onStrokesChange, tool, color }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const current = useRef<Stroke | null>(null)
  const strokesRef = useRef(strokes)
  useLayoutEffect(() => { strokesRef.current = strokes }, [strokes])

  // Redraw on change and on resize
  useEffect(() => {
    const c = ref.current
    if (!c) return
    renderInk(c, strokes)
  }, [strokes])

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ro = new ResizeObserver(() => renderInk(c, strokesRef.current))
    ro.observe(c)
    return () => ro.disconnect()
  }, [])

  function point(e: RPointerEvent<HTMLCanvasElement>): [number, number] {
    const r = e.currentTarget.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width]
  }

  function down(e: RPointerEvent<HTMLCanvasElement>) {
    if (!tool) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const [x, y] = point(e)
    current.current = { tool, color, width: tool === 'eraser' ? ERASER_WIDTH : PEN_WIDTH, pts: [x, y] }
    redrawWithCurrent()
  }

  function move(e: RPointerEvent<HTMLCanvasElement>) {
    const s = current.current
    if (!s) return
    const [x, y] = point(e)
    s.pts.push(x, y)
    redrawWithCurrent()
  }

  function up() {
    const s = current.current
    if (!s) return
    current.current = null
    onStrokesChange([...strokesRef.current, s])
  }

  function redrawWithCurrent() {
    const c = ref.current
    if (!c || !current.current) return
    const ctx = renderInk(c, strokesRef.current)
    if (ctx) drawStroke(ctx, current.current, c.clientWidth, c)
  }

  return (
    <canvas
      ref={ref}
      className={`ink-canvas ${tool ? 'is-active' : ''}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      aria-hidden
    />
  )
}
