import { useEffect, useRef } from 'react'

export const RELOCK_AFTER_MS = 5000

// Calls onLock once the page has been hidden for RELOCK_AFTER_MS.
// Timers are throttled or frozen in the background, so the check also runs on return.
export function useRelock(enabled: boolean, onLock: () => void): void {
  const cb = useRef(onLock)
  useEffect(() => { cb.current = onLock })

  useEffect(() => {
    if (!enabled) return
    let hiddenAt: number | null = null
    let timer: number | undefined

    function onChange() {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now()
        timer = window.setTimeout(() => cb.current(), RELOCK_AFTER_MS)
      } else {
        clearTimeout(timer)
        if (hiddenAt != null && Date.now() - hiddenAt >= RELOCK_AFTER_MS) cb.current()
        hiddenAt = null
      }
    }

    document.addEventListener('visibilitychange', onChange)
    return () => {
      document.removeEventListener('visibilitychange', onChange)
      clearTimeout(timer)
    }
  }, [enabled])
}
