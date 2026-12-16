import { useEffect, useState } from 'react'
import type { LiveTrip } from './transit'

export interface LiveState {
  trips: LiveTrip[] | null
  /** When the MTA feed was generated (unix seconds). */
  at: number | null
  error: string | null
}

/**
 * Live trips for some lines from /api/trains, refreshed every 20 seconds
 * while the page is visible. Keeps the last good answer when a fetch fails
 * (no signal underground), so the app falls back gracefully.
 */
export function useLiveTrains(lines: string[]): LiveState {
  const key = [...new Set(lines)].sort().join(',')
  const [state, setState] = useState<LiveState>({ trips: null, at: null, error: null })

  useEffect(() => {
    if (!key) return
    let stop = false
    let timer: ReturnType<typeof setTimeout>
    const load = async () => {
      clearTimeout(timer)
      if (document.visibilityState === 'visible') {
        try {
          const res = await fetch(`/api/trains?lines=${encodeURIComponent(key)}`)
          if (!res.ok) throw new Error(`${res.status}`)
          const data = (await res.json()) as { at: number; trips: LiveTrip[] }
          if (!stop) setState({ trips: data.trips, at: data.at, error: null })
        } catch (e) {
          if (!stop) setState((s) => ({ ...s, error: String(e) }))
        }
      }
      if (!stop) timer = setTimeout(load, 20_000)
    }
    load()
    const onVis = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      stop = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [key])

  return state
}

/** Current time in unix seconds, ticking every `ms`. */
export function useNow(ms = 5000) {
  const [now, setNow] = useState(() => Date.now() / 1000)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() / 1000), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}
