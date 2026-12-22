import { useEffect, useRef } from 'react'
import { inkBottom, renderInk } from '../lib/ink'
import type { Stroke } from '../lib/ink'

interface Props {
  text: string
  strokes: Stroke[]
  className?: string
}

// View-only page. All metrics scale with width (container query units), so it
// matches the editor at any size.
export function PageSheet({ text, strokes, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    renderInk(c, strokes)
    const ro = new ResizeObserver(() => renderInk(c, strokes))
    ro.observe(c)
    return () => ro.disconnect()
  }, [strokes])

  return (
    <div className={`page-sheet ${className}`}>
      <div className="page-text page-sheet__text">{text}</div>
      {/* spacer: padding-top % is relative to width, matching width-normalized ink */}
      <div style={{ paddingTop: `${inkBottom(strokes) * 100}%` }} aria-hidden />
      <canvas ref={ref} className="ink-canvas" aria-hidden />
    </div>
  )
}
