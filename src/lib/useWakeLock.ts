import { useEffect } from 'react'

/** Long enough for a slow turn, short enough that a forgotten phone still goes to sleep. */
const IDLE_MS = 10 * 60 * 1000

/** Keep the screen on until nobody has touched it for a while. Does nothing where unsupported. */
export function useWakeLock() {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | undefined
    let requesting = false
    let stopped = false
    let idle = 0

    const letSleep = () => {
      lock?.release()
      lock = undefined
    }

    const stayAwake = async () => {
      clearTimeout(idle)
      idle = window.setTimeout(letSleep, IDLE_MS)
      if (requesting || document.hidden || (lock && !lock.released)) return
      requesting = true
      try {
        lock = await navigator.wakeLock.request('screen')
        if (stopped) letSleep()
      } catch {
        // Refused, for example in low power mode. The next tap tries again.
      }
      requesting = false
    }

    stayAwake()
    // The browser drops the lock whenever the page is hidden, so ask again on return.
    document.addEventListener('visibilitychange', stayAwake)
    document.addEventListener('click', stayAwake)
    return () => {
      stopped = true
      clearTimeout(idle)
      document.removeEventListener('visibilitychange', stayAwake)
      document.removeEventListener('click', stayAwake)
      letSleep()
    }
  }, [])
}
