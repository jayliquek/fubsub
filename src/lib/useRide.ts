import { useEffect, useMemo } from 'react'
import { useLiveTrains, useNow } from './live'
import { useApp } from './store'
import { rideStops, track } from './transit'

/** The active ride, its stops, and where you are on it right now. */
export function useRide() {
  const { active, updateProgress } = useApp()
  const lines = active ? active.ride.legs.map((l) => l.line) : []
  const live = useLiveTrains(lines)
  const now = useNow(5000)
  const stops = useMemo(() => (active ? rideStops(active.ride) : []), [active?.ride]) // eslint-disable-line react-hooks/exhaustive-deps
  const tracking = active ? track(active.ride, active.prog, live.trips, now) : null

  // Remember the train we matched you to, and anchor the timetable fallback
  // to when that train reaches your stop, so losing signal underground
  // doesn't lose your place.
  const firstTrip = tracking?.tripIds[0] ?? null
  const boardAt = tracking?.trainIn != null ? Math.round(now + tracking.trainIn) : null
  useEffect(() => {
    if (!active) return
    const patch: Parameters<typeof updateProgress>[0] = {}
    if (firstTrip && firstTrip !== active.prog.tripIds[0]) patch.tripIds = [firstTrip, ...active.prog.tripIds.slice(1)]
    if (boardAt && Math.abs(boardAt - active.prog.startedAt) > 20) patch.startedAt = boardAt
    if (Object.keys(patch).length) updateProgress(patch)
  }, [firstTrip, boardAt]) // eslint-disable-line react-hooks/exhaustive-deps

  return { active, stops, tracking, now, live }
}

export const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '')
export const minsFrom = (unix: number, now: number) => Math.max(0, Math.round((unix - now) / 60))
