import { useState } from 'react'
import { InkCanvas } from '../components/InkCanvas'
import { PageSheet } from '../components/PageSheet'
import { StopButton } from '../components/StopButton'
import { Timer } from '../components/Timer'
import type { InkColor, InkTool, Stroke } from '../lib/ink'
import { W } from '../wording'

export interface EarlierPage {
  cycle: number
  text: string
  strokes: Stroke[]
}

interface Props {
  cycle: number
  text: string
  onTextChange(text: string): void
  strokes: Stroke[]
  onStrokesChange(strokes: Stroke[]): void
  earlier: EarlierPage[]
  remainingMs: number
  onStop(): void
}

function prompt(cycle: number): string {
  if (cycle === 5) return W.pagePromptCycle5
  if (cycle >= 2) return W.pagePromptCycles2to4
  return W.pagePromptCycle1
}

type Mode = 'write' | InkTool

export function PageScreen({ cycle, text, onTextChange, strokes, onStrokesChange, earlier, remainingMs, onStop }: Props) {
  const [mode, setMode] = useState<Mode>('write')
  const [color, setColor] = useState<InkColor>('ink1')
  const [viewing, setViewing] = useState<EarlierPage | null>(null)
  const p = prompt(cycle)

  const modes: { m: Mode; label: string }[] = [
    { m: 'write', label: W.toolWrite },
    { m: 'pen', label: W.toolPen },
    { m: 'eraser', label: W.toolEraser },
  ]

  return (
    <div className="screen screen--page">
      {earlier.length > 0 && (
        <div className="page-desk" aria-label={W.earlierPages}>
          {earlier.map(e => (
            <button key={e.cycle} className="page-desk__thumb" onClick={() => setViewing(e)} aria-label={W.openPage(e.cycle)}>
              <PageSheet text={e.text} strokes={e.strokes} />
            </button>
          ))}
        </div>
      )}
      <div className="page-heading">
        {cycle <= 4 && <span className="page-label">{W.cycleLabel(cycle)}</span>}
        <p className="screen__cycle-prompt">{p}</p>
      </div>

      <div className="page-tools" role="toolbar">
        {modes.map(({ m, label }) => (
          <button key={m} className={`page-tool ${mode === m ? 'is-on' : ''}`} aria-pressed={mode === m} onClick={() => setMode(m)}>
            {label}
          </button>
        ))}
        <button
          className="page-tool page-tool--swatch"
          aria-label={color === 'ink1' ? W.inkColor1 : W.inkColor2}
          title={W.inkSwitch}
          onClick={() => { setColor(color === 'ink1' ? 'ink2' : 'ink1'); setMode('pen') }}
        >
          <span className="page-tool__dot" style={{ background: `var(--${color})` }} />
        </button>
        <button className="page-tool" disabled={strokes.length === 0} onClick={() => onStrokesChange(strokes.slice(0, -1))}>
          {W.toolUndo}
        </button>
      </div>

      <div className="page-surface">
        <textarea
          className={`page-text page-textarea ${mode === 'write' ? 'is-lined' : ''}`}
          value={text}
          onChange={e => onTextChange(e.target.value)}
          placeholder={W.pagePlaceholder}
          aria-label={W.pageWritingArea}
        />
        <InkCanvas strokes={strokes} onStrokesChange={onStrokesChange} tool={mode === 'write' ? null : mode} color={color} />
      </div>

      <div className="screen__footer">
        <Timer remainingMs={remainingMs} />
        <StopButton onStop={onStop} />
      </div>

      {viewing && (
        <div className="fullscreen-layer page-viewer">
          <div className="page-viewer__inner">
            <PageSheet text={viewing.text} strokes={viewing.strokes} className="page-sheet--full" />
            <button className="btn btn--primary" onClick={() => setViewing(null)}>{W.close}</button>
          </div>
        </div>
      )}
    </div>
  )
}
