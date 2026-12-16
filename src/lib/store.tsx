import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import stationsData from '../data/stations.json'
import factsData from '../data/facts.json'
import cardsData from '../data/cards.json'
import sampleFinds from '../data/sample-finds.json'
import live from '../data/sample-live.json'
import type { Arrival, FareCard, Fact, Find, LineId, LineStatus, Mode, Station } from '../data/types'

export const stations = stationsData as Station[]
export const facts = factsData as Fact[]
export const cards = cardsData as FareCard[]

export const stationById = (id: string) => stations.find((s) => s.id === id)

/**
 * The fallback list from the spec, so no station is ever empty:
 * 1. facts about this station, 2. its artwork (MTA art catalog, not wired yet),
 * 3. facts about its lines, then facts that fit any station.
 */
export function factsFor(station: Station, mode: Mode): Fact[] {
  const here = facts.filter((f) => f.scope === 'station' && f.stopIds?.some((s) => station.stopIds.includes(s)))
  const line = facts.filter((f) => f.scope === 'line' && f.lines?.some((l) => station.lines.includes(l)))
  const any = facts.filter((f) => f.scope === 'any')
  const ordered = [...here, ...line, ...any]
  const forMode = ordered.filter((f) => f.modes.includes(mode))
  return forMode.length ? forMode : ordered
}

const FINDS_KEY = 'headhouse.finds.v1'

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
  ride: typeof live.ride & { line: LineId }
  finds: Find[]
  addFind: (f: Omit<Find, 'date'>) => void
  hasFound: (id: string) => boolean
}

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [stationId, setStationId] = useState(live.stationId)
  const [mode, setMode] = useState<Mode>('waiting')
  const [finds, setFinds] = useState<Find[]>(loadFinds)

  const addFind = useCallback((f: Omit<Find, 'date'>) => {
    setFinds((prev) => {
      if (prev.some((p) => p.id === f.id && p.date === todayISO())) return prev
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
      ride: live.ride as AppState['ride'],
      finds,
      addFind,
      hasFound: (id: string) => finds.some((f) => f.id === id),
    }),
    [stationId, mode, finds, addFind],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside AppProvider')
  return v
}
