/**
 * Live trains at a station, from the MTA feed (/api/trains).
 * Trip planning and ride tracking were removed on 2026-12-16 (Jay: focus on
 * the station you're at); see git history before that date to restore them.
 */
import type { LineId, Station } from '../data/types'

export type Dir = 'N' | 'S'

/** Express variants run on their parent line's platforms and show its bullet. */
export const bulletOf = (line: string): LineId => (line === '6X' ? '6' : line === '7X' ? '7' : line === 'FX' ? 'F' : (line as LineId))

// ---------- Stations by stop ----------

let stationOfStop = new Map<string, Station>()
export function indexStations(list: Station[]) {
  stationOfStop = new Map()
  for (const s of list) for (const id of s.stopIds) if (!stationOfStop.has(id)) stationOfStop.set(id, s)
}
export const stationForStop = (stopId: string) => stationOfStop.get(stopId)

/** Metres between two points. */
export function distance(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371000
  const toRad = Math.PI / 180
  const dLat = (b.lat - a.lat) * toRad
  const dLon = (b.lon - a.lon) * toRad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// ---------- Live trains ----------

export interface LiveTrip {
  id: string
  line: string
  dir: Dir
  stops: [string, number][]
}

export interface Arrival {
  line: LineId
  dir: Dir
  stopId: string
  at: number
  headsign: string
}

/** Next trains at a station: one per line and direction, soonest first. */
export function arrivalsAt(station: Station, trips: LiveTrip[], nowSec: number): Arrival[] {
  const seen = new Map<string, Arrival>()
  for (const t of trips) {
    const hit = t.stops.find(([s, at]) => station.stopIds.includes(s) && at >= nowSec - 20)
    if (!hit) continue
    // Trains that end here aren't boardable.
    if (t.stops[t.stops.length - 1][0] === hit[0]) continue
    const key = `${bulletOf(t.line)}|${t.dir}`
    const prev = seen.get(key)
    if (prev && prev.at <= hit[1]) continue
    const label = station.dirs?.[hit[0]]?.[t.dir === 'N' ? 0 : 1]
    const end = stationOfStop.get(t.stops[t.stops.length - 1][0])?.name
    seen.set(key, { line: bulletOf(t.line), dir: t.dir, stopId: hit[0], at: hit[1], headsign: label && label !== 'Last Stop' ? label : end ?? '' })
  }
  return [...seen.values()].sort((a, b) => a.at - b.at)
}

