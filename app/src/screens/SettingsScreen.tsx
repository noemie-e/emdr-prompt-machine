import { useState } from 'react'
import type { Theme } from '../lib/vault'
import { W } from '../wording'

interface Props {
  recoveryEnabled: boolean
  onRecoveryChange(enabled: boolean): void
  theme: Theme
  onThemeChange(theme: Theme): void
  onDeleteEverything(): void
  onOutsideHelp(): void
  onReview(): void
  onClose(): void
}

export function SettingsScreen({ recoveryEnabled, onRecoveryChange, theme, onThemeChange, onDeleteEverything, onOutsideHelp, onReview, onClose }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (confirmDelete) {
    return (
      <div className="screen screen--center">
        <p className="screen__prompt">{W.settingsDeleteWarning}</p>
        <button className="btn btn--danger" onClick={onDeleteEverything}>{W.settingsDeleteConfirm}</button>
        <button className="btn btn--ghost" onClick={() => setConfirmDelete(false)}>{W.loginResetCancel}</button>
      </div>
    )
  }

  return (
    <div className="screen screen--center">
      <h1 className="screen__title">{W.settingsTitle}</h1>
      <button
        type="button"
        role="switch"
        aria-checked={recoveryEnabled}
        className={`closing__toggle ${recoveryEnabled ? 'is-on' : ''}`}
        onClick={() => onRecoveryChange(!recoveryEnabled)}
      >
        <span>{W.settingsRecovery}</span>
        <span className="closing__toggle-state">{recoveryEnabled ? W.yes : W.no}</span>
      </button>
      <button
        type="button"
        role="switch"
        aria-checked={theme === 'light'}
        className={`closing__toggle ${theme === 'light' ? 'is-on' : ''}`}
        onClick={() => onThemeChange(theme === 'light' ? 'dark' : 'light')}
      >
        <span>{W.settingsLightTheme}</span>
        <span className="closing__toggle-state">{theme === 'light' ? W.yes : W.no}</span>
      </button>
      <button className="btn btn--ghost" onClick={onOutsideHelp}>{W.stopOutsideHelp}</button>
      <button className="btn btn--secondary" onClick={onReview}>{W.settingsReview}</button>
      <button className="btn btn--danger" onClick={() => setConfirmDelete(true)}>{W.settingsDeleteAll}</button>
      <p className="screen__prompt screen__prompt--muted">{W.settingsBrowserNote}</p>
      <button className="btn btn--primary" onClick={onClose}>{W.back}</button>
    </div>
  )
}
