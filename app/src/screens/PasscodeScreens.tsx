import { useState } from 'react'
import type { FormEvent } from 'react'
import { MIN_PASSCODE_LENGTH, setPasscode, unlock, wipeEverything } from '../lib/vault'
import { W } from '../wording'

// preview: review mode — validation shows, nothing is written
export function SetPasscodeScreen({ onDone, preview = false }: { onDone(): void; preview?: boolean }) {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (a.length < MIN_PASSCODE_LENGTH) return setError(W.passcodeTooShort(MIN_PASSCODE_LENGTH))
    if (a !== b) return setError(W.passcodeMismatch)
    if (preview) return
    setBusy(true)
    await setPasscode(a)
    onDone()
  }

  return (
    <form className="screen screen--center" onSubmit={submit}>
      <h1 className="screen__title">{W.passcodeSetTitle}</h1>
      <p className="screen__prompt">{W.passcodeSetBody}</p>
      <p className="screen__prompt screen__prompt--muted">{W.passcodeSetWarning}</p>
      <input className="naming-input" type="password" autoComplete="new-password" aria-label={W.passcodeField}
        placeholder={W.passcodeField} value={a} onChange={e => { setA(e.target.value); setError(null) }} autoFocus />
      <input className="naming-input" type="password" autoComplete="new-password" aria-label={W.passcodeConfirmField}
        placeholder={W.passcodeConfirmField} value={b} onChange={e => { setB(e.target.value); setError(null) }} />
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn--primary" type="submit" disabled={busy || !a || !b}>
        {busy ? W.passcodeWorking : W.passcodeSetButton}
      </button>
    </form>
  )
}

export function LoginScreen({ onUnlocked, onWiped, preview = false }: { onUnlocked(): void; onWiped(): void; preview?: boolean }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (preview) return
    setBusy(true)
    const ok = await unlock(code)
    setBusy(false)
    if (ok) onUnlocked()
    else { setError(true); setCode('') }
  }

  if (confirmReset) {
    return (
      <div className="screen screen--center">
        <p className="screen__prompt">{W.loginResetWarning}</p>
        <button className="btn btn--danger" onClick={async () => { if (preview) return; await wipeEverything(); onWiped() }}>
          {W.loginResetConfirm}
        </button>
        <button className="btn btn--ghost" onClick={() => setConfirmReset(false)}>{W.loginResetCancel}</button>
      </div>
    )
  }

  return (
    <form className="screen screen--center" onSubmit={submit}>
      <h1 className="screen__title">{W.loginTitle}</h1>
      <input className="naming-input" type="password" autoComplete="current-password" aria-label={W.passcodeField}
        value={code} onChange={e => { setCode(e.target.value); setError(false) }} autoFocus />
      {error && <p className="form-error" role="alert">{W.loginWrong}</p>}
      <button className="btn btn--primary" type="submit" disabled={busy || !code}>
        {busy ? W.passcodeWorking : W.loginButton}
      </button>
      <button className="btn btn--ghost" type="button" onClick={() => setConfirmReset(true)}>{W.loginForgot}</button>
    </form>
  )
}
