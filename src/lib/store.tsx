import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import baseStations from '../data/stations.json'
import datasetStations from '../data/stations-from-dataset.json'
import datasetFacts from '../data/facts.json'
import factBank2019 from '../data/fact-bank-2019.json'
import setsData from '../data/sets.json'
import cardsData from '../data/cards.json'
import sampleFinds from '../data/sample-finds.json'
import live from '../data/sample-live.json'
import type { Arrival, FactSet, FareCard, Fact, Find, LineId, LineStatus, Mode, Station } from '../data/types'

/**
 * Stations: the MTA station list (424 stations from 475 stops), plus any
 * station the fact dataset names that the list lacks. A dataset station that
 * shares a stop ID with a listed one is folded into it.
 */
function mergeStations(): Station[] {
  const out = (baseStations as Station[]).map((s) => ({ ...s, stopIds: [...s.stopIds], lines: [...s.lines] }))
  for (const d of datasetStations as Station[]) {
    const same = out.find((s) => s.stopIds.some((id) => d.stopIds.includes(id)))
    if (!same) {
      out.push(d)
      continue
    }
    for (const id of d.stopIds) if (!same.stopIds.includes(id)) same.stopIds.push(id)
    for (const l of d.lines) if (!same.lines.includes(l)) same.lines.push(l)
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
}

export const stations = mergeStations()
/** Jay's dataset (84 facts) first, then the MTA 2019 fact bank from the spec. */
export const facts = [...(datasetFacts as Fact[]), ...(factBank2019 as Fact[])]
export const sets = setsData as FactSet[]
export const cards = cardsData as FareCard[]

export const stationById = (id: string) => stations.find((s) => s.id === id)
export const setOf = (fact: Fact) => sets.find((s) => s.name === fact.set)
/** The fare card earned by "Found it" at this station, if any. Newest card wins. */
export const cardsAt = (station: Station) => cards.filter((c) => c.stopIds.some((id) => station.stopIds.includes(id)))

/** Nearest station to a point, worked out on the phone. Location never leaves it. */
export function nearestStation(lat: number, lon: number): Station | undefined {
  const rad = Math.PI / 180
  let best: Station | undefined
  let bestD = Infinity
  for (const s of stations) {
    if (s.lat == null || s.lon == null) continue
    const dLat = (s.lat - lat) * rad
    const dLon = (s.lon - lon) * rad * Math.cos(lat * rad)
    const d = dLat * dLat + dLon * dLon
    if (d < bestD) {
      bestD = d
      best = s
    }
  }
  return best
}

const PRIORITY = { high: 0, medium: 1, low: 2 } as const
const rank = (f: Fact) => PRIORITY[f.priority] + (f.status === 'Needs checking' ? 3 : 0)

/**
 * The fallback list from the spec, so no station is ever empty:
 * 1. facts about this station, 2. its artwork (MTA art catalog, not wired yet),
 * 3. facts about its lines, then facts that fit any station.
 * Within each step: high priority first, "Needs checking" last.
 */
export function factsFor(station: Station, mode: Mode): Fact[] {
  const by = (list: Fact[]) => [...list].sort((a, b) => rank(a) - rank(b))
  const here = by(facts.filter((f) => f.scope === 'station' && f.stopIds?.some((s) => station.stopIds.includes(s))))
  const line = by(facts.filter((f) => f.scope === 'line' && f.lines?.some((l) => station.lines.includes(l))))
  const any = by(facts.filter((f) => f.scope === 'any'))
  const ordered = [...here, ...line, ...any]
  const forMode = ordered.filter((f) => f.modes.includes(mode))
  return forMode.length ? forMode : ordered
}

/** Facts for a ride: the stops ahead, then the line, then any-station riding facts. */
export function factsForRide(line: LineId, stationIds: string[]): Fact[] {
  const stops = stationIds.flatMap((id) => stationById(id)?.stopIds ?? [])
  const by = (list: Fact[]) => [...list].sort((a, b) => rank(a) - rank(b))
  const riding = facts.filter((f) => f.modes.includes('riding'))
  const ahead = by(riding.filter((f) => f.scope === 'station' && f.lines?.includes(line) !== false && f.stopIds?.some((s) => stops.includes(s))))
  const onLine = by(riding.filter((f) => f.scope === 'line' && f.lines?.includes(line)))
  const any = by(riding.filter((f) => f.scope === 'any'))
  return [...onLine, ...ahead, ...any]
}

const FINDS_KEY = 'funsub.finds.v1'

function loadFinds(): Find[] {
  try {
    const raw = localStorage.getItem(FINDS_KEY)
    if (raw) return JSON.parse(raw) as Find[]
  } catch {
    /* storage blocked; fall through */
  }
  // Until real finds exist, show the mockup's December collection.
  return sampleFinds as Find[]
}

export function todayISO(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

interface AppState {
  station: Station
  setStationId: (id: string) => void
  mode: Mode
  setMode: (m: Mode) => void
  arrivals: Arrival[]
  statuses: LineStatus[]
  fetchedAt: Date
  /** Sample train times only exist for one station until the feed server is built. */
  hasLiveTimes: boolean
  ride: Ride
  /** Pick where you're going. Returns false if no direct train goes there. */
  setDestination: (toId: string) => boolean
  finds: Find[]
  addFind: (f: Omit<Find, 'date'>) => void
  hasFound: (id: string) => boolean
}

export interface RideStop {
  stationId: string
  time?: string
  tile?: string
}
export interface Ride {
  line: LineId
  fromId: string
  toId: string
  stops: RideStop[]
  currentIndex: number
}

const sampleRide = live.ride as Ride

/** The first line that runs through both stations, if any. */
export function directLine(a: Station, b: Station): LineId | undefined {
  return a.lines.find((l) => b.lines.includes(l))
}

/**
 * A ride from one station to another. Only the sample ride (L, Union Sq to
 * Bedford Av) knows the stops between; others list just the two ends until
 * stop order comes from the MTA's GTFS schedule.
 */
function makeRide(fromId: string, toId: string, line: LineId): Ride {
  if (fromId === sampleRide.fromId && toId === sampleRide.toId && line === sampleRide.line) return sampleRide
  return { line, fromId, toId, stops: [{ stationId: fromId }, { stationId: toId }], currentIndex: 0 }
}

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [stationId, setStationId] = useState(live.stationId)
  const [mode, setMode] = useState<Mode>('waiting')
  const [finds, setFinds] = useState<Find[]>(loadFinds)
  const [ride, setRide] = useState<Ride>(sampleRide)

  const setDestination = useCallback(
    (toId: string) => {
      const from = stationById(stationId)
      const to = stationById(toId)
      if (!from || !to || from.id === to.id) return false
      const line = directLine(from, to)
      if (!line) return false
      setRide(makeRide(from.id, to.id, line))
      return true
    },
    [stationId],
  )

  const addFind = useCallback((f: Omit<Find, 'date'>) => {
    setFinds((prev) => {
      // Facts and cards are found once; a stop can be checked into once a day.
      const already = prev.some((p) => p.id === f.id && (f.kind !== 'stop' || p.date === todayISO()))
      if (already) return prev
      const next = [...prev, { ...f, date: todayISO() }]
      try {
        localStorage.setItem(FINDS_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const value = useMemo<AppState>(
    () => ({
      station: stationById(stationId) ?? stations[0],
      setStationId,
      mode,
      setMode,
      arrivals: live.arrivals as Arrival[],
      statuses: live.statuses as LineStatus[],
      fetchedAt: new Date(live.fetchedAt),
      hasLiveTimes: stationId === live.stationId,
      ride,
      setDestination,
      finds,
      addFind,
      hasFound: (id: string) => finds.some((f) => f.id === id),
    }),
    [stationId, mode, finds, addFind, ride, setDestination],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside AppProvider')
  return v
}
