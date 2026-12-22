// Review mode: step through every user-visible screen with no clock and no writes.
// Uses the real screen components and the same wording file as a session.

import { useState } from 'react'
import type { ReactNode } from 'react'
import { StopOverlay } from '../components/StopOverlay'
import { playChime, unlock } from '../engine/chimes'
import type { ChimeKind } from '../engine/clock'
import type { Stroke } from '../lib/ink'
import { SESSION_BLOCKS } from '../engine/timeline'
import type { Block } from '../engine/timeline'
import { W } from '../wording'
import { BreathScreen } from './BreathScreen'
import { ClosingScreen } from './ClosingScreen'
import { FirstRunScreen } from './FirstRunScreen'
import { GroundingScreen } from './GroundingScreen'
import { NamingScreen } from './NamingScreen'
import { OutsideHelpScreen } from './OutsideHelpScreen'
import { PageScreen } from './PageScreen'
import { LoginScreen, SetPasscodeScreen } from './PasscodeScreens'
import { RatingScreen } from './RatingScreen'
import { RecoveryPermissionScreen, ResumeScreen } from './RecoveryScreens'
import { ReplayScreen } from './ReplayScreen'
import { TappingScreen } from './TappingScreen'

const noop = () => {}
const MIN = 60_000

interface Chime { label: string; kind: ChimeKind }

interface Step {
  id: string
  title: string
  caption: string
  words: string[]
  chimes: Chime[]
  render(): ReactNode
}

// Page and rating keep local, throwaway state; keyed by step so it clears on step change.
function ReviewPage({ cycle }: { cycle: number }) {
  const [text, setText] = useState('')
  const [strokes, setStrokes] = useState<Stroke[]>([])
  return (
    <PageScreen cycle={cycle} text={text} onTextChange={setText} strokes={strokes} onStrokesChange={setStrokes}
      earlier={[]} remainingMs={5 * MIN} onStop={noop} />
  )
}

function ReviewRating() {
  const [value, setValue] = useState<number | null>(null)
  return <RatingScreen value={value} onChange={setValue} remainingMs={45_000} onStop={noop} />
}

const END_TO_TAP: Chime = { label: W.reviewChimeTapStart, kind: 'start' }
const END: Chime = { label: W.reviewChimeEnd, kind: 'transition' }
const pageWords = (extra?: string) => [...(extra ? [extra] : []), W.toolWrite, W.toolPen, W.toolEraser, W.toolUndo, W.pagePlaceholder, W.stop]

const PRE_SESSION: Step[] = [
  { id: 'first-run', title: W.firstRunTitle, caption: W.reviewCapFirstRun,
    words: [W.firstRunTitle, W.firstRunBody, W.firstRunConfirm], chimes: [],
    render: () => <FirstRunScreen onContinue={noop} /> },
  { id: 'set-passcode', title: W.passcodeSetTitle, caption: W.reviewCapFirstRun,
    words: [W.passcodeSetTitle, W.passcodeSetBody, W.passcodeSetWarning, W.passcodeTooShort(6), W.passcodeMismatch, W.passcodeSetButton], chimes: [],
    render: () => <SetPasscodeScreen onDone={noop} preview /> },
  { id: 'recovery-permission', title: W.reviewTitleRecovery, caption: W.reviewCapFirstRun,
    words: [W.recoveryQuestion, W.recoveryYes, W.recoveryNo, W.recoveryNote], chimes: [],
    render: () => <RecoveryPermissionScreen onChoose={noop} /> },
  { id: 'login', title: W.loginTitle, caption: W.reviewCapLogin,
    words: [W.loginTitle, W.loginButton, W.loginWrong, W.loginForgot, W.loginResetWarning, W.loginResetConfirm], chimes: [],
    render: () => <LoginScreen onUnlocked={noop} onWiped={noop} preview /> },
  { id: 'naming', title: W.reviewTitleNaming, caption: W.reviewCapNaming,
    words: [W.namingPrompt, W.namingPlaceholder, W.namingBegin, W.namingTestChime], chimes: [END],
    render: () => <NamingScreen onBegin={noop} onSettings={noop} onHistory={noop} /> },
]

const POST_SESSION: Step[] = [
  { id: 'stop', title: W.reviewTitleStop, caption: W.reviewCapStop,
    words: [W.stopResume, W.stopSettle, W.stopEnd, W.stopOutsideHelp], chimes: [],
    render: () => (
      <>
        <TappingScreen isFirst={false} isRegrounding={false} remainingMs={MIN} onStop={noop} />
        <StopOverlay onResume={noop} onSettle={noop} onEnd={noop} onOutsideHelp={noop} />
      </>
    ) },
  { id: 'grounding', title: W.groundingTitle, caption: W.reviewCapGrounding,
    words: [W.groundingStep1, W.groundingStep2, W.groundingStep3, W.groundingStep4, W.groundingBreatheIn, W.groundingBreatheOut, W.groundingBreathsDone, W.groundingDone],
    chimes: [],
    render: () => <GroundingScreen key="g" onDone={noop} onOutsideHelp={noop} /> },
  { id: 'outside-help', title: W.outsideHelpTitle, caption: W.reviewCapHelp,
    words: [W.outsideHelpTitle, W.outsideHelpCrisis, W.outsideHelpGroup], chimes: [],
    render: () => <OutsideHelpScreen onClose={noop} /> },
  { id: 'closing', title: W.reviewTitleClosing, caption: W.reviewCapClosing,
    words: [W.closingQuestion, W.closingSaveWriting, W.closingSaveDrawings, W.closingSaveRatings, W.closingSave, W.closingDiscard], chimes: [],
    render: () => <ClosingScreen key="c1" onSave={noop} onSettle={noop} onOutsideHelp={noop} onFinish={noop} /> },
  { id: 'closing-quiet', title: W.reviewTitleClosingQuiet, caption: W.reviewCapClosingQuiet,
    words: [W.closingQuiet, W.stopSettle, W.stopOutsideHelp, W.closingFinish], chimes: [],
    render: () => <ClosingScreen key="c2" initialStep="quiet" onSave={noop} onSettle={noop} onOutsideHelp={noop} onFinish={noop} /> },
  { id: 'resume', title: W.resumeTitle, caption: W.reviewCapResume,
    words: [W.resumeTitle, W.resumeBody(W.reviewSampleLabel), W.resumeButton, W.resumeDiscard], chimes: [],
    render: () => <ResumeScreen label={W.reviewSampleLabel} onResume={noop} onDiscard={noop} /> },
]

const isTap = (b?: Block) => b?.kind === 'tapping' || b?.kind === 'regrounding-tap'

// Session steps come straight from the timeline, so review order = session order.
function sessionSteps(): Step[] {
  return SESSION_BLOCKS.slice(1).map((block, i, rest) => {
    const next = rest[i + 1]
    const end: Chime = isTap(next) ? END_TO_TAP : END
    const secs = (n: number) => n * 1000
    switch (block.kind) {
      case 'replay':
        return { id: block.id, title: W.reviewTitleReplay, caption: W.reviewCapReplay,
          words: [W.replayInstruction, W.replayDone, W.stop], chimes: [END],
          render: () => <ReplayScreen onDone={noop} onStop={noop} /> }
      case 'page': {
        const c = block.cycle
        const promptText = c === 5 ? W.pagePromptCycle5 : c === 1 ? W.pagePromptCycle1 : W.pagePromptCycles2to4
        return { id: block.id, title: c <= 4 ? W.reviewTitlePage(W.cycleLabel(c)) : W.reviewTitleFinalPage,
          caption: W.reviewCapPage, words: pageWords(promptText),
          chimes: [{ label: W.reviewChimeWarning, kind: 'warning' }, end],
          render: () => <ReviewPage key={block.id} cycle={c} /> }
      }
      case 'rating':
        return { id: block.id, title: W.reviewTitleRating, caption: W.reviewCapRating,
          words: [W.ratingQuestion, W.ratingScaleLow, W.ratingScaleHigh, W.ratingNotSet], chimes: [end],
          render: () => <ReviewRating key={block.id} /> }
      case 'tapping': {
        const first = block.id === 'tap-c1-1'
        return { id: block.id, title: first ? W.reviewTitleTapFirst : W.reviewTitleTap, caption: W.reviewCapTap,
          words: [first ? W.tappingFirst : W.tappingLater], chimes: [{ label: W.reviewChimeStart, kind: 'start' }, end],
          render: () => <TappingScreen key={block.id} isFirst={first} isRegrounding={false} remainingMs={secs(60)} onStop={noop} /> }
      }
      case 'breath':
        return { id: block.id, title: W.reviewTitleBreath, caption: W.reviewCapBreath,
          words: [W.breathInstruction], chimes: [end],
          render: () => <BreathScreen key={block.id} isRegrounding={false} page={{ text: W.reviewSamplePage, strokes: [] }} remainingMs={secs(10)} onStop={noop} /> }
      case 'regrounding-tap':
        return { id: block.id, title: W.reviewTitleRegroundTap, caption: W.reviewCapTap,
          words: [W.tappingRegrounding], chimes: [{ label: W.reviewChimeStart, kind: 'start' }, end],
          render: () => <TappingScreen key={block.id} isFirst={false} isRegrounding remainingMs={secs(60)} onStop={noop} /> }
      case 'regrounding-breath':
        return { id: block.id, title: W.reviewTitleRegroundBreath, caption: W.reviewCapBreath,
          words: [W.breathRegrounding], chimes: [end],
          render: () => <BreathScreen key={block.id} isRegrounding remainingMs={secs(10)} onStop={noop} /> }
      default:
        throw new Error(`Unhandled block ${block.kind}`)
    }
  })
}

const STEPS: Step[] = [...PRE_SESSION, ...sessionSteps(), ...POST_SESSION]

export const REVIEW_STEP_COUNT = STEPS.length

function play(kind: ChimeKind) {
  unlock().then(() => playChime(kind)).catch(() => {})
}

export function ReviewMode({ onExit }: { onExit(): void }) {
  const [index, setIndex] = useState(0)
  const [panel, setPanel] = useState<null | 'steps' | 'list'>(null)
  const step = STEPS[index]

  function go(i: number) {
    setIndex(Math.max(0, Math.min(STEPS.length - 1, i)))
    setPanel(null)
  }

  return (
    <div className="review">
      <div className="review__banner" role="status">
        <span>{W.reviewModeBanner}</span>
        <button className="review__exit" onClick={onExit}>{W.reviewExit}</button>
      </div>

      <div className="review__stage">{step.render()}</div>

      <div className="review__controls">
        <p className="review__caption">
          <span className="review__count">{index + 1} / {STEPS.length}</span> {step.title} — {step.caption}
        </p>
        <div className="review__row">
          <button className="btn btn--ghost" disabled={index === 0} onClick={() => go(index - 1)}>{W.back}</button>
          <button className="btn btn--ghost" onClick={() => setPanel('steps')}>{W.reviewSteps}</button>
          <button className="btn btn--ghost" onClick={() => setPanel('list')}>{W.reviewReadAll}</button>
          <button className="btn btn--primary" disabled={index === STEPS.length - 1} onClick={() => go(index + 1)}>{W.next}</button>
        </div>
        {step.chimes.length > 0 && (
          <div className="review__row">
            {step.chimes.map(c => (
              <button key={c.label} className="btn btn--secondary review__chime" onClick={() => play(c.kind)}>{c.label}</button>
            ))}
          </div>
        )}
      </div>

      {panel === 'steps' && (
        <div className="review__panel">
          <ol className="review__steps">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <button className={`review__step ${i === index ? 'is-on' : ''}`} onClick={() => go(i)}>
                  {i + 1}. {s.title}
                </button>
              </li>
            ))}
          </ol>
          <button className="btn btn--primary" onClick={() => setPanel(null)}>{W.close}</button>
        </div>
      )}

      {panel === 'list' && (
        <div className="review__panel review__panel--read">
          {STEPS.map((s, i) => (
            <section key={s.id} className="review__read-step">
              <h2>{i + 1}. {s.title}</h2>
              <p className="review__read-caption">{s.caption}</p>
              {s.words.map((w, j) => <p key={j} className="review__read-words">{w}</p>)}
            </section>
          ))}
          <button className="btn btn--primary" onClick={() => setPanel(null)}>{W.close}</button>
        </div>
      )}
    </div>
  )
}
