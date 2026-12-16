/**
 * Ride planning and tracking from the MTA schedule (src/data/routes.json,
 * built by `npm run import-gtfs`) and the live feed (/api/trains).
 */
import routesData from '../data/routes.json'
import type { LineId, Station } from '../data/types'

interface Pattern {
  dir: 0 | 1
  to: string
  trips: number
  stops: string[]
  secs: number[]
  shape: string | null
}
interface LineData {
  name: string
  color: string
  patterns: Pattern[]
}
const LINES = routesData.lines as unknown as Record<string, LineData>
const SHAPES = routesData.shapes as Record<string, string>

export type Dir = 'N' | 'S'
/** MTA direction_id 0 is northbound ("N" platforms), 1 is southbound. */
const dirOf = (p: Pattern): Dir => (p.dir === 0 ? 'N' : 'S')

/** Express variants run on their parent line's platforms and show its bullet. */
export const bulletOf = (line: string): LineId => (line === '6X' ? '6' : line === '7X' ? '7' : line === 'FX' ? 'F' : (line as LineId))

// ---------- Stations by stop ----------

let stationOfStop = new Map<string, Station>()
export function indexStations(list: Station[]) {
  stationOfStop = new Map()
  for (const s of list) for (const id of s.stopIds) if (!stationOfStop.has(id)) stationOfStop.set(id, s)
}
export const stationForStop = (stopId: string) => stationOfStop.get(stopId)

// ---------- Geometry ----------

export function decodePolyline(str: string): [number, number][] {
  const out: [number, number][] = []
  let [i, lat, lon] = [0, 0, 0]
  while (i < str.length) {
    for (const k of [0, 1]) {
      let [shift, result, b] = [0, 0, 0]
      do {
        b = str.charCodeAt(i++) - 63
        result |= (b & 0x1f) << shift
        shift += 5
      } while (b >= 0x20)
      const d = result & 1 ? ~(result >> 1) : result >> 1
      if (k === 0) lat += d
      else lon += d
    }
    out.push([lat / 1e5, lon / 1e5])
  }
  return out
}

const shapeCache = new Map<string, [number, number][]>()
export function shapePoints(id: string | null) {
  if (!id || !SHAPES[id]) return []
  if (!shapeCache.has(id)) shapeCache.set(id, decodePolyline(SHAPES[id]))
  return shapeCache.get(id)!
}
export const allShapes = () =>
  Object.entries(LINES).flatMap(([line, l]) =>
    l.patterns.filter((p, i, a) => a.findIndex((q) => q.shape === p.shape) === i).map((p) => ({ line, color: l.color, pts: shapePoints(p.shape) })),
  )
export const lineColor = (line: string) => LINES[line]?.color ?? '#808183'

/** Metres between two points. */
export function distance(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371000
  const toRad = Math.PI / 180
  const dLat = (b.lat - a.lat) * toRad
  const dLon = (b.lon - a.lon) * toRad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// ---------- Planning ----------

export interface Leg {
  line: string
  dir: Dir
  /** Plain headsign, like "8 Av". */
  to: string
  /** GTFS stop ids from boarding stop to getting-off stop, in order. */
  stopIds: string[]
  stationIds: string[]
  /** Scheduled seconds from boarding to each stop. */
  secs: number[]
  shape: string | null
}

export interface Ride {
  fromId: string
  toId: string
  legs: Leg[]
  /** Scheduled minutes door to door on the train(s), transfers included. */
  minutes: number
}

/** Rough wait for a pattern, from how many trips run in the timetable week. */
const waitPenalty = (p: Pattern) => Math.min(1800, (3 * 20 * 3600) / Math.max(p.trips, 1) / 2)
const TRANSFER_SECS = 240

function legOf(line: string, p: Pattern, i: number, j: number): Leg {
  const stopIds = p.stops.slice(i, j + 1)
  return {
    line,
    dir: dirOf(p),
    to: p.to,
    stopIds,
    stationIds: stopIds.map((s) => stationOfStop.get(s)?.id ?? s),
    secs: p.secs.slice(i, j + 1).map((t) => t - p.secs[i]),
    shape: p.shape,
  }
}

/**
 * Best ride from one station to another: a direct train if one goes, else
 * one change. Scored by scheduled time plus a rough wait, so a rare
 * rush-hour-only variant loses to the train that comes every few minutes.
 */
export function planRide(from: Station, to: Station): Ride | null {
  if (from.id === to.id) return null
  type Cand = { cost: number; legs: Leg[] }
  let best: Cand | null = null
  const consider = (c: Cand) => {
    if (!best || c.cost < best.cost) best = c
  }

  const runs: { line: string; p: Pattern }[] = Object.entries(LINES).flatMap(([line, l]) => l.patterns.map((p) => ({ line, p })))
  const indexIn = (p: Pattern, st: Station) => p.stops.findIndex((s) => st.stopIds.includes(s))

  // Direct.
  for (const { line, p } of runs) {
    const i = indexIn(p, from)
    if (i < 0) continue
    const j = p.stops.findIndex((s, k) => k > i && to.stopIds.includes(s))
    if (j < 0) continue
    consider({ cost: p.secs[j] - p.secs[i] + waitPenalty(p), legs: [legOf(line, p, i, j)] })
  }
  if (best) return finish(from, to, best)

  // One change.
  const firsts = runs.map((r) => ({ ...r, i: indexIn(r.p, from) })).filter((r) => r.i >= 0)
  const seconds = runs.map((r) => ({ ...r, n: indexIn(r.p, to) })).filter((r) => r.n >= 0)
  for (const a of firsts) {
    for (let k = a.i + 1; k < a.p.stops.length; k++) {
      const mid = stationOfStop.get(a.p.stops[k])
      if (!mid) continue
      for (const b of seconds) {
        if (bulletOf(b.line) === bulletOf(a.line)) continue
        const m = b.p.stops.findIndex((s, x) => x < b.n && mid.stopIds.includes(s))
        if (m < 0) continue
        const cost = a.p.secs[k] - a.p.secs[a.i] + waitPenalty(a.p) + TRANSFER_SECS + b.p.secs[b.n] - b.p.secs[m] + waitPenalty(b.p)
        consider({ cost, legs: [legOf(a.line, a.p, a.i, k), legOf(b.line, b.p, m, b.n)] })
      }
    }
  }
  return best ? finish(from, to, best) : null
}

function finish(from: Station, to: Station, c: { legs: Leg[] }): Ride {
  const ride = c.legs.reduce((n, l) => n + l.secs[l.secs.length - 1], 0) + (c.legs.length - 1) * TRANSFER_SECS
  return { fromId: from.id, toId: to.id, legs: c.legs, minutes: Math.round(ride / 60) }
}

/** Every stop of a ride in order. A change station appears once, on the leg you arrive by. */
export function rideStops(ride: Ride) {
  const out: { stationId: string; stopId: string; leg: number; change: boolean }[] = []
  ride.legs.forEach((leg, li) => {
    leg.stopIds.forEach((stopId, k) => {
      if (li > 0 && k === 0) return
      out.push({ stationId: leg.stationIds[k], stopId, leg: li, change: li < ride.legs.length - 1 && k === leg.stopIds.length - 1 })
    })
  })
  return out
}

// ---------- Live trains ----------

export interface LiveTrip {
  id: string
  line: string
  dir: Dir
  stops: [string, number][]
}

/** Next trains at a station: one per line and direction, soonest first. */
export function arrivalsAt(station: Station, trips: LiveTrip[], nowSec: number) {
  const seen = new Map<string, { line: LineId; dir: Dir; stopId: string; at: number; headsign: string }>()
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

// ---------- Tracking ----------

export interface Tracking {
  /** Waiting for the first train, on board, or there. */
  phase: 'waiting' | 'riding' | 'arrived'
  /** Index into rideStops() of the last stop you were at. */
  at: number
  /** Expected unix seconds at each stop of rideStops(). */
  times: number[]
  /** Seconds until your train reaches the boarding stop (waiting phase). */
  trainIn: number | null
  /** Where the position comes from. */
  source: 'live' | 'schedule' | 'location'
  /** Trip ids we've matched you to, per leg. */
  tripIds: (string | null)[]
}

export interface RideProgress {
  startedAt: number
  /** Trip picked for each leg once we see it in the feed. */
  tripIds: (string | null)[]
  /** Stop index a GPS fix put you at, and when. */
  fix?: { index: number; at: number }
}

/**
 * Where you are on a ride. Live data first: we match you to the train
 * headed for your boarding stop and follow it stop by stop. If the feed is
 * missing (no signal), we fall back to the timetable from when you got on.
 * A good location fix near a stop wins over both.
 */
export function track(ride: Ride, prog: RideProgress, trips: LiveTrip[] | null, nowSec: number): Tracking {
  const stops = rideStops(ride)
  const times: number[] = new Array(stops.length).fill(0)
  const tripIds = [...prog.tripIds]
  let source: Tracking['source'] = 'schedule'
  let trainIn: number | null = null

  // Schedule baseline: board on leaving, then timetable gaps.
  let t = prog.startedAt
  let idx = 0
  ride.legs.forEach((leg, li) => {
    leg.secs.forEach((s, k) => {
      if (li > 0 && k === 0) return
      times[idx++] = t + s
    })
    t += leg.secs[leg.secs.length - 1] + TRANSFER_SECS
  })

  if (trips) {
    let offset = 0
    ride.legs.forEach((leg, li) => {
      const legStart = offset
      offset += leg.stopIds.length - (li > 0 ? 1 : 0)
      const startIdx = li === 0 ? 0 : legStart - 1
      const sameRun = (x: LiveTrip) => bulletOf(x.line) === bulletOf(leg.line) && x.dir === leg.dir
      let trip = trips.find((x) => x.id === tripIds[li])
      if (!trip) {
        // Not matched yet: the next train due at the boarding stop that also
        // stops where you get off, no earlier than you could get there.
        const ready = li === 0 ? nowSec - 30 : times[startIdx]
        const last = leg.stopIds[leg.stopIds.length - 1]
        const cands = trips
          .filter(sameRun)
          .map((x) => ({ x, at: x.stops.find(([s]) => s === leg.stopIds[0])?.[1] }))
          .filter((c) => c.at !== undefined && c.at >= ready && c.x.stops.some(([s]) => s === last))
          .sort((a, b) => a.at! - b.at!)
        if (cands[0]) {
          trip = cands[0].x
          if (li === 0) tripIds[li] = trip.id
        }
      }
      if (!trip) return
      source = 'live'
      const at = new Map(trip.stops)
      leg.stopIds.forEach((s, k) => {
        if (li > 0 && k === 0) return
        const v = at.get(s)
        if (v) times[legStart + k - (li > 0 ? 1 : 0)] = v
      })
      const board = at.get(leg.stopIds[0])
      if (li === 0 && board) trainIn = board - nowSec
      if (li > 0 && board) times[startIdx] = Math.min(times[startIdx], board - 60)
      // Stops the train already passed drop out of the feed: keep them in the past.
      leg.stopIds.forEach((s, k) => {
        const i = legStart + k - (li > 0 ? 1 : 0)
        if (k > 0 && !at.has(s) && [...at.keys()].some((x) => leg.stopIds.indexOf(x) > k)) times[i] = Math.min(times[i], nowSec - 1)
      })
    })
    // Keep times in order (passed stops can be earlier than the board time).
    for (let i = times.length - 2; i >= 0; i--) times[i] = Math.min(times[i], times[i + 1])
  }

  let at = 0
  for (let i = 0; i < times.length; i++) if (times[i] <= nowSec) at = i
  if (prog.fix && nowSec - prog.fix.at < 120 && prog.fix.index > at) {
    at = prog.fix.index
    source = 'location'
  }
  const phase: Tracking['phase'] = at >= stops.length - 1 ? 'arrived' : at === 0 && (trainIn ?? 0) > 0 ? 'waiting' : 'riding'
  return { phase, at, times, trainIn, source, tripIds }
}
