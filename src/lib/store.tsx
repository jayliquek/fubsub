import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import baseStations from '../data/stations.json'
import datasetStations from '../data/stations-from-dataset.json'
import datasetFacts from '../data/facts.json'
import factBank2019 from '../data/fact-bank-2019.json'
import setsData from '../data/sets.json'
import cardsData from '../data/cards.json'
import type { FactSet, FareCard, Fact, Find, LineId, Mode, Station } from '../data/types'
import { distance, indexStations, planRide, rideStops, type Ride, type RideProgress } from './transit'

/**
 * Stations: the MTA station list (424 stations from 475 stops), plus any
 * station the fact dataset names that the list lacks. A dataset station that
 * shares a stop ID with a listed one is folded into it.
 */
function mergeStations(): Station[] {
  const out = (baseStations as unknown as Station[]).map((s) => ({ ...s, stopIds: [...s.stopIds], lines: [...s.lines] }))
  for (const d of datasetStations as Station[]) {
    // The listed station sharing the most stops (a dataset row can name a
    // neighbour's stop too, like Times Sq listing Bryant Pk's D16).
    const shared = (s: Station) => s.stopIds.filter((id) => d.stopIds.includes(id)).length
    const same = out.filter((s) => shared(s) > 0).sort((a, b) => shared(b) - shared(a))[0]
    if (!same) {
      out.push(d)
      continue
    }
    // Only take stops no other listed station owns.
    for (const id of d.stopIds) if (!out.some((s) => s.stopIds.includes(id))) same.stopIds.push(id)
    for (const l of d.lines) if (!same.lines.includes(l)) same.lines.push(l)
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
}

export const stations = mergeStations()
indexStations(stations)
/** Jay's dataset (84 facts) first, then the MTA 2019 fact bank from the spec. */
export const facts = [...(datasetFacts as Fact[]), ...(factBank2019 as Fact[])]
export const sets = setsData as FactSet[]
export const cards = cardsData as FareCard[]

export const stationById = (id: string) => stations.find((s) => s.id === id)
export const setOf = (fact: Fact) => sets.find((s) => s.name === fact.set)
/** The fare card earned by "Found it" at this station, if any. Newest card wins. */
export const cardsAt = (station: Station) => cards.filter((c) => c.stopIds.some((id) => station.stopIds.includes(id)))

const PRIORITY = { high: 0, medium: 1, low: 2 } as const
const rank = (f: Fact) => PRIORITY[f.priority] + (f.status === 'Needs checking' ? 3 : 0)

// ---------- Fewer repeats ----------

const SEEN_KEY = 'funsub.seen.v1'
let seen: Set<string> = new Set(load<string[]>(SEEN_KEY, []))
/** Remember a fact the rider opened, so other stations lead with new ones. */
export function markSeen(id: string) {
  if (seen.has(id)) return
  seen = new Set([...seen, id])
  save(SEEN_KEY, [...seen].slice(-300))
}

/** Small stable hash, so each station shuffles shared facts its own way. */
function hash(str: string) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return h >>> 0
}
/**
 * Shared facts (about a line, or any station) shuffled per station and day,
 * unseen ones first, and only a few of them, so walking from station to
 * station you don't get the same cards in the same order.
 */
function shared(list: Fact[], seed: string, keep: number) {
  const fresh = (f: Fact) => (seen.has(f.id) ? 1 : 0)
  return [...list]
    .sort((a, b) => fresh(a) - fresh(b) || Math.floor(rank(a) / 3) - Math.floor(rank(b) / 3) || hash(seed + a.id) - hash(seed + b.id))
    .slice(0, keep)
}

/**
 * The fallback list from the spec, so no station is ever empty:
 * 1. facts about this station, 2. its artwork (MTA art catalog, not wired yet),
 * 3. facts about its lines, then facts that fit any station.
 * Station facts keep their priority order; shared facts rotate (see shared()).
 */
export function factsFor(station: Station, mode: Mode): Fact[] {
  const seed = station.id + todayISO()
  const fits = (f: Fact) => f.modes.includes(mode)
  const by = (list: Fact[]) => [...list].sort((a, b) => rank(a) - rank(b))
  const all = facts.filter(fits).length ? facts.filter(fits) : facts
  const here = by(all.filter((f) => f.scope === 'station' && f.stopIds?.some((s) => station.stopIds.includes(s))))
  const line = shared(all.filter((f) => f.scope === 'line' && f.lines?.some((l) => station.lines.includes(l))), seed, here.length ? 3 : 5)
  const any = shared(all.filter((f) => f.scope === 'any'), seed, here.length ? 2 : 4)
  return [...here, ...line, ...any]
}

/** Facts for a ride: the line, the stops ahead, then a few any-station riding facts. */
export function factsForRide(line: LineId, stationIds: string[]): Fact[] {
  const seed = line + (stationIds[0] ?? '') + todayISO()
  const stops = stationIds.flatMap((id) => stationById(id)?.stopIds ?? [])
  const by = (list: Fact[]) => [...list].sort((a, b) => rank(a) - rank(b))
  const riding = facts.filter((f) => f.modes.includes('riding'))
  const ahead = by(riding.filter((f) => f.scope === 'station' && f.lines?.includes(line) !== false && f.stopIds?.some((s) => stops.includes(s))))
  const onLine = shared(riding.filter((f) => f.scope === 'line' && f.lines?.includes(line)), seed, 4)
  const any = shared(riding.filter((f) => f.scope === 'any'), seed, 3)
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
  // A new phone starts with an empty collection.
  return []
}

/** The day this phone first opened Funsub: where the calendar starts. */
export const firstUsed: string = (() => {
  const key = 'funsub.since.v1'
  const known = load<string | null>(key, null)
  if (known) return known
  const today = todayISO()
  save(key, today)
  return today
})()

// ---------- Milestones ----------

/**
 * Fare cards are milestones: the Nth card comes with your Nth threshold of
 * different stations visited. Spaced so the first few come fast and the
 * last one means every station in the system.
 */
export const MILESTONES = [1, 3, 5, 10, 25, 50, 100, 125, 150, 175, 200, 225, 250, 275, 300, 325, 350, 375, 424]

const stationOfStopId = (stopId: string) => stations.find((s) => s.stopIds.includes(stopId))?.id ?? stopId

/** Stations visited and milestone cards earned, worked out from check-ins. */
export function progress(finds: Find[]) {
  const visits = finds.filter((f) => f.kind === 'stop').sort((a, b) => a.date.localeCompare(b.date))
  const seen = new Set<string>()
  const earned: { card: FareCard; date: string; at: number }[] = []
  for (const v of visits) {
    const id = stationOfStopId(v.id)
    if (seen.has(id)) continue
    seen.add(id)
    const i = MILESTONES.indexOf(seen.size)
    if (i >= 0 && cards[i]) earned.push({ card: cards[i], date: v.date, at: seen.size })
  }
  const next = MILESTONES.find((m) => m > seen.size) ?? null
  return { stations: seen, earned, next, toNext: next == null ? 0 : next - seen.size }
}

export function todayISO(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export interface Fix {
  lat: number
  lon: number
  accuracy: number
  at: number
}
export type LocationStatus = 'unknown' | 'asking' | 'on' | 'denied' | 'unavailable'

/** Nearest station to a point, and how far it is in metres. */
export function nearestStation(lat: number, lon: number) {
  let best: Station | null = null
  let bestD = Infinity
  for (const s of stations) {
    if (s.lat == null || s.lon == null) continue
    const d = distance({ lat, lon }, { lat: s.lat, lon: s.lon })
    if (d < bestD) [best, bestD] = [s, d]
  }
  return best ? { station: best, metres: bestD } : null
}

/** Closer than this to a station counts as being there. */
const AT_STATION_M = 450

export interface ActiveRide {
  ride: Ride
  prog: RideProgress
}

interface AppState {
  station: Station
  setStationId: (id: string) => void
  mode: Mode
  setMode: (m: Mode) => void
  /** Last location fix, if the rider shared it. */
  fix: Fix | null
  locationStatus: LocationStatus
  /** Ask for location (shows the browser prompt the first time). */
  locate: () => void
  /** The ride in progress, if any. */
  active: ActiveRide | null
  /** Plans a ride from your station; false if no train gets there with one change or fewer. */
  setDestination: (toId: string) => boolean
  updateProgress: (p: Partial<RideProgress>) => void
  endRide: () => void
  finds: Find[]
  addFind: (f: Omit<Find, 'date'>) => void
  hasFound: (id: string) => boolean
}

const Ctx = createContext<AppState | null>(null)

const RIDE_KEY = 'funsub.ride.v1'
const STATION_KEY = 'funsub.station.v1'
const LOC_KEY = 'funsub.location.v1'

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: unknown) {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage blocked */
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [stationId, setStationIdRaw] = useState<string>(() => load(STATION_KEY, '602'))
  const [mode, setMode] = useState<Mode>('waiting')
  const [finds, setFinds] = useState<Find[]>(loadFinds)
  const [fix, setFix] = useState<Fix | null>(null)
  const [locationStatus, setLocationStatus] = useState<LocationStatus>(() => (load(LOC_KEY, false) ? 'on' : 'unknown'))
  const [active, setActive] = useState<ActiveRide | null>(() => {
    const a = load<ActiveRide | null>(RIDE_KEY, null)
    // A ride left open for over 3 hours is over.
    return a && Date.now() / 1000 - a.prog.startedAt < 3 * 3600 ? a : null
  })
  // Once the rider picks a station by hand, location stops overriding it for a while.
  const pickedAt = useRef(0)

  const setStationId = useCallback((id: string) => {
    pickedAt.current = Date.now()
    setStationIdRaw(id)
    save(STATION_KEY, id)
  }, [])

  const onFix = useCallback((pos: GeolocationPosition) => {
    const f = { lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy, at: Date.now() / 1000 }
    setFix(f)
    setLocationStatus('on')
    save(LOC_KEY, true)
    const near = nearestStation(f.lat, f.lon)
    if (near && near.metres < AT_STATION_M + f.accuracy && Date.now() - pickedAt.current > 10 * 60_000) {
      setStationIdRaw(near.station.id)
      save(STATION_KEY, near.station.id)
    }
  }, [])
  const onError = useCallback((e: GeolocationPositionError) => {
    if (e.code === e.PERMISSION_DENIED) {
      setLocationStatus('denied')
      save(LOC_KEY, false)
    } else setLocationStatus((s) => (s === 'asking' ? 'unavailable' : s))
  }, [])

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) return setLocationStatus('unavailable')
    setLocationStatus((s) => (s === 'on' ? s : 'asking'))
    navigator.geolocation.getCurrentPosition(onFix, onError, { enableHighAccuracy: true, timeout: 15_000, maximumAge: 30_000 })
  }, [onFix, onError])

  // If location was shared before (or the browser already allows it), use it right away.
  useEffect(() => {
    if (!('geolocation' in navigator)) return
    if (locationStatus === 'on') {
      locate()
      return
    }
    navigator.permissions
      ?.query({ name: 'geolocation' as PermissionName })
      .then((p) => {
        if (p.state === 'granted') locate()
        if (p.state === 'denied') setLocationStatus('denied')
      })
      .catch(() => {})
    // Run once on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // While riding, watch location: above ground (and at stations with signal)
  // a fix near a stop on the ride pins you to it.
  useEffect(() => {
    if (!active || locationStatus !== 'on') return
    const stops = rideStops(active.ride)
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const f = { lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy, at: Date.now() / 1000 }
        setFix(f)
        if (f.accuracy > 150) return
        let best = -1
        let bestD = Infinity
        stops.forEach((s, i) => {
          const st = stationById(s.stationId)
          if (st?.lat == null || st.lon == null) return
          const d = distance(f, { lat: st.lat, lon: st.lon })
          if (d < bestD) [best, bestD] = [i, d]
        })
        if (best >= 0 && bestD < 200) setActive((a) => (a ? { ...a, prog: { ...a.prog, fix: { index: best, at: f.at } } } : a))
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10_000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [active?.ride, locationStatus]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    save(RIDE_KEY, active)
  }, [active])

  const station = stationById(stationId) ?? stations[0]

  const setDestination = useCallback(
    (toId: string) => {
      const to = stationById(toId)
      const ride = to ? planRide(station, to) : null
      if (!ride) return false
      setActive({ ride, prog: { startedAt: Date.now() / 1000, tripIds: ride.legs.map(() => null) } })
      return true
    },
    [station],
  )
  const updateProgress = useCallback((p: Partial<RideProgress>) => setActive((a) => (a ? { ...a, prog: { ...a.prog, ...p } } : a)), [])
  const endRide = useCallback(() => setActive(null), [])

  const addFind = useCallback((f: Omit<Find, 'date'>) => {
    setFinds((prev) => {
      // Facts and cards are found once; a stop can be checked into once a day.
      const already = prev.some((p) => p.id === f.id && (f.kind !== 'stop' || p.date === todayISO()))
      if (already) return prev
      const next = [...prev, { ...f, date: todayISO() }]
      save(FINDS_KEY, next)
      return next
    })
  }, [])

  const value = useMemo<AppState>(
    () => ({
      station,
      setStationId,
      mode,
      setMode,
      fix,
      locationStatus,
      locate,
      active,
      setDestination,
      updateProgress,
      endRide,
      finds,
      addFind,
      hasFound: (id: string) => finds.some((f) => f.id === id),
    }),
    [station, setStationId, mode, fix, locationStatus, locate, active, setDestination, updateProgress, endRide, finds, addFind],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside AppProvider')
  return v
}

export type { LineId }
