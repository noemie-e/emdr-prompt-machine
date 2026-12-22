import { useEffect, useRef, useState } from 'react'
import { StopOverlay } from './components/StopOverlay'
import { useSessionClock } from './hooks/useSessionClock'
import { useRelock } from './hooks/useRelock'
import { useWakeLock } from './hooks/useWakeLock'
import { clearRecovery, readRecovery, writeRecovery } from './lib/recovery'
import type { RecoveryCopy } from './lib/recovery'
import type { Stroke } from './lib/ink'
import { newSession } from './lib/session'
import type { SaveChoice, SessionData } from './lib/session'
import { saveSession } from './lib/store'
import { getPrefs, hasPasscode, lock, setPrefs, wipeEverything } from './lib/vault'
import type { Theme } from './lib/vault'
import { BreathScreen } from './screens/BreathScreen'
import { ClosingScreen } from './screens/ClosingScreen'
import { FirstRunScreen } from './screens/FirstRunScreen'
import { HistoryScreen } from './screens/HistoryScreen'
import { GroundingScreen } from './screens/GroundingScreen'
import { NamingScreen } from './screens/NamingScreen'
import { OutsideHelpScreen } from './screens/OutsideHelpScreen'
import { PageScreen } from './screens/PageScreen'
import { LoginScreen, SetPasscodeScreen } from './screens/PasscodeScreens'
import { RatingScreen } from './screens/RatingScreen'
import { RecoveryPermissionScreen, ResumeScreen } from './screens/RecoveryScreens'
import { ReplayScreen } from './screens/ReplayScreen'
import { ReviewMode } from './screens/ReviewMode'
import { SettingsScreen } from './screens/SettingsScreen'
import { TappingScreen } from './screens/TappingScreen'
import './styles.css'

type AppPhase =
  | 'loading' | 'first-run' | 'set-passcode' | 'recovery-permission' | 'login'
  | 'resume-offer' | 'naming' | 'settings' | 'history' | 'session' | 'closing' | 'review'
type Overlay = null | 'stop' | 'grounding' | 'help'

// Phases where the key is held and the app re-locks when backgrounded
const LOCKABLE: AppPhase[] = ['resume-offer', 'naming', 'settings', 'history', 'session', 'closing', 'review']

const RECOVERY_DEBOUNCE_MS = 500

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('loading')
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [helpReturn, setHelpReturn] = useState<Overlay>(null) // where outside-help returns to
  const [session, setSession] = useState<SessionData | null>(null)
  const [recoveryEnabled, setRecoveryEnabled] = useState(false)
  const [pendingRecovery, setPendingRecovery] = useState<RecoveryCopy | null>(null)
  const [theme, setTheme] = useState<Theme>('dark')
  const [locked, setLocked] = useState(false) // re-lock after backgrounding; phase and session kept underneath

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])

  const { clock, currentBlock, state, start, pause, resume, advance, stop } = useSessionClock()
  useWakeLock(phase === 'session' && !locked) // screen stays awake for the whole session

  // Backgrounded 5 s or more → drop the key and ask for the passcode. A running session pauses.
  useRelock(LOCKABLE.includes(phase) && !locked, () => {
    if (phase === 'session') pause()
    lock()
    setLocked(true)
  })

  // Recovery copy: live only while a session runs; guarded synchronously so no write lands after a clear.
  const recoveryLive = useRef(false)
  const recoveryTimer = useRef<number | undefined>(undefined)

  function endRecovery() {
    recoveryLive.current = false
    clearTimeout(recoveryTimer.current)
    void clearRecovery()
  }

  useEffect(() => {
    if (!recoveryLive.current || !recoveryEnabled || !session || locked) return
    clearTimeout(recoveryTimer.current)
    const copy: RecoveryCopy = { session, blockIndex: state.blockIndex }
    recoveryTimer.current = window.setTimeout(() => {
      if (recoveryLive.current) writeRecovery(copy).catch(() => {}) // fails only if locked meanwhile
    }, RECOVERY_DEBOUNCE_MS)
  }, [session, state.blockIndex, recoveryEnabled, locked])

  // Boot: theme (plain pref, readable before login), then passcode set → login, else first run
  useEffect(() => {
    Promise.all([getPrefs(), hasPasscode()]).then(([p, has]) => {
      setTheme(p.theme)
      setPhase(has ? 'login' : 'first-run')
    })
  }, [])

  // Natural end of the timeline → closing screen
  useEffect(() => clock.on(e => {
    if (e.type === 'session-end') { endRecovery(); setOverlay(null); setPhase('closing') }
  }), [clock])

  async function handleUnlocked() {
    const prefs = await getPrefs()
    setRecoveryEnabled(prefs.recoveryEnabled)
    const copy = await readRecovery()
    if (copy) { setPendingRecovery(copy); setPhase('resume-offer') }
    else setPhase('naming')
  }

  async function handleRecoveryChoice(enabled: boolean) {
    await setPrefs({ recoveryEnabled: enabled })
    setRecoveryEnabled(enabled)
    setPhase('naming')
  }

  function beginSession(data: SessionData, fromIndex: number) {
    setSession(data)
    recoveryLive.current = true
    setPhase('session')
    start(fromIndex)
  }

  function handleBegin(label: string) {
    beginSession(newSession(label), 1) // block 0 is naming, already done
  }

  function handleResumeRecovered() {
    if (!pendingRecovery) return
    beginSession(pendingRecovery.session, pendingRecovery.blockIndex) // restarts the interrupted block
    setPendingRecovery(null)
  }

  function handleDiscardRecovered() {
    endRecovery()
    setPendingRecovery(null)
    setPhase('naming')
  }

  function handleStop() { pause(); setOverlay('stop') }
  function handleResume() { setOverlay(null); resume() }
  function handleSettle() { setOverlay('grounding') } // clock stays paused
  function openHelp() { setHelpReturn(overlay); setOverlay('help') }

  function handleEnd() {
    endRecovery() // Stop → End session wipes the copy at once
    stop()
    setOverlay(null)
    setPhase('closing')
  }

  function handleSave(choice: SaveChoice) {
    if (session) void saveSession(session, choice)
    setSession(null) // wipe whatever wasn't saved
  }

  async function handleRecoveryToggle(enabled: boolean) {
    await setPrefs({ recoveryEnabled: enabled })
    setRecoveryEnabled(enabled)
  }

  async function handleThemeChange(t: Theme) {
    setTheme(t)
    await setPrefs({ theme: t })
  }

  async function handleDeleteEverything() {
    endRecovery()
    await wipeEverything()
    setSession(null)
    setRecoveryEnabled(false)
    setTheme('dark')
    setPhase('first-run')
  }

  function handleRelocked() {
    setLocked(false)
    if (phase === 'session' && overlay === null) setOverlay('stop') // resume is the user's choice
  }

  function handleWipedWhileLocked() {
    recoveryLive.current = false
    stop()
    setLocked(false)
    setOverlay(null)
    setSession(null)
    setRecoveryEnabled(false)
    setTheme('dark')
    setPhase('first-run')
  }

  function setPage(cycle: number, text: string) {
    setSession(s => (s ? { ...s, pages: { ...s.pages, [cycle]: text } } : s))
  }

  function setStrokes(cycle: number, strokes: Stroke[]) {
    setSession(s => (s ? { ...s, drawings: { ...s.drawings, [cycle]: strokes } } : s))
  }

  function setRating(cycle: number, value: number | null) {
    setSession(s => (s ? { ...s, ratings: { ...s.ratings, [cycle]: value } } : s))
  }

  const block = currentBlock
  const remaining = state.blockRemainingMs

  function renderBlock() {
    switch (block.kind) {
      case 'replay':
        return <ReplayScreen onDone={advance} onStop={handleStop} />
      case 'page':
        return (
          <PageScreen
            key={block.id}
            cycle={block.cycle}
            text={session?.pages[block.cycle] ?? ''}
            onTextChange={t => setPage(block.cycle, t)}
            strokes={session?.drawings[block.cycle] ?? []}
            onStrokesChange={st => setStrokes(block.cycle, st)}
            earlier={Array.from({ length: block.cycle - 1 }, (_, i) => ({
              cycle: i + 1,
              text: session?.pages[i + 1] ?? '',
              strokes: session?.drawings[i + 1] ?? [],
            }))}
            remainingMs={remaining}
            onStop={handleStop}
          />
        )
      case 'rating':
        return (
          <RatingScreen
            key={block.id}
            value={session?.ratings[block.cycle] ?? null}
            onChange={v => setRating(block.cycle, v)}
            remainingMs={remaining}
            onStop={handleStop}
          />
        )
      case 'tapping':
        return (
          <TappingScreen
            isFirst={block.id === 'tap-c1-1'}
            isRegrounding={false}
            remainingMs={remaining}
            onStop={handleStop}
          />
        )
      case 'breath':
        return (
          <BreathScreen
            isRegrounding={false}
            page={{ text: session?.pages[block.cycle] ?? '', strokes: session?.drawings[block.cycle] ?? [] }}
            remainingMs={remaining}
            onStop={handleStop}
          />
        )
      case 'regrounding-tap':
        return <TappingScreen isFirst={false} isRegrounding remainingMs={remaining} onStop={handleStop} />
      case 'regrounding-breath':
        return <BreathScreen isRegrounding remainingMs={remaining} onStop={handleStop} />
      default:
        return <div className="screen screen--center"><p>…</p></div>
    }
  }

  function renderMain() {
    switch (phase) {
      case 'loading':
        return <div className="screen" />
      case 'first-run':
        return <FirstRunScreen onContinue={() => setPhase('set-passcode')} />
      case 'set-passcode':
        return <SetPasscodeScreen onDone={() => setPhase('recovery-permission')} />
      case 'recovery-permission':
        return <RecoveryPermissionScreen onChoose={handleRecoveryChoice} />
      case 'login':
        return <LoginScreen onUnlocked={handleUnlocked} onWiped={() => setPhase('first-run')} />
      case 'resume-offer':
        return (
          <ResumeScreen
            label={pendingRecovery?.session.label ?? ''}
            onResume={handleResumeRecovered}
            onDiscard={handleDiscardRecovered}
          />
        )
      case 'naming':
        return <NamingScreen onBegin={handleBegin} onSettings={() => setPhase('settings')} onHistory={() => setPhase('history')} />
      case 'settings':
        return (
          <SettingsScreen
            recoveryEnabled={recoveryEnabled}
            onRecoveryChange={handleRecoveryToggle}
            theme={theme}
            onThemeChange={handleThemeChange}
            onDeleteEverything={handleDeleteEverything}
            onOutsideHelp={openHelp}
            onReview={() => setPhase('review')}
            onClose={() => setPhase('naming')}
          />
        )
      case 'closing':
        return (
          <ClosingScreen
            onSave={handleSave}
            onSettle={() => setOverlay('grounding')}
            onOutsideHelp={openHelp}
            onFinish={() => { setOverlay(null); setPhase('naming') }}
          />
        )
      case 'session':
        return renderBlock()
      case 'history':
        return <HistoryScreen onClose={() => setPhase('naming')} />
      case 'review':
        return <ReviewMode onExit={() => setPhase('naming')} />
    }
  }

  const groundingVisible = overlay === 'grounding' || (overlay === 'help' && helpReturn === 'grounding')

  // Slow fade on each new screen (CSS respects reduced motion)
  const screenKey = phase === 'session' ? block.id : phase

  // Locked: the login covers everything; screens underneath stay mounted (hidden) so their state survives.
  return (
    <>
      {locked && (
        <div className="fade-in">
          <LoginScreen onUnlocked={handleRelocked} onWiped={handleWipedWhileLocked} />
        </div>
      )}
      <div hidden={locked} style={{ display: locked ? 'none' : 'contents' }}>
      <div className="fade-in" key={screenKey}>{renderMain()}</div>
      {overlay === 'stop' && (
        <StopOverlay
          onResume={handleResume}
          onSettle={handleSettle}
          onEnd={handleEnd}
          onOutsideHelp={openHelp}
        />
      )}
      {groundingVisible && (
        <GroundingScreen
          onDone={() => setOverlay(phase === 'closing' ? null : 'stop')}
          onOutsideHelp={openHelp}
        />
      )}
      {overlay === 'help' && <OutsideHelpScreen onClose={() => setOverlay(helpReturn)} />}
      </div>
    </>
  )
}
