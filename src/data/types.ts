// Shapes of the plain JSON content files. The spec keeps content as data so the
// iPhone app can load the same files; keep these types free of React.

export type LineId =
  | '1' | '2' | '3' | '4' | '5' | '6' | '7'
  | 'A' | 'C' | 'E' | 'B' | 'D' | 'F' | 'M'
  | 'G' | 'J' | 'Z' | 'L' | 'N' | 'Q' | 'R' | 'W'
  | 'GS' | 'FS' | 'H'

export type Mode = 'walking' | 'waiting' | 'riding'

export interface Station {
  /** MTA complex ID from the MTA station list. */
  id: string
  name: string
  lines: LineId[]
  /** GTFS stop IDs (parent stops) that belong to this complex. */
  stopIds: string[]
  lat: number
  lon: number
}

export interface Fact {
  id: string
  /** Where the fact applies. The app falls back station -> art -> line -> any. */
  scope: 'station' | 'line' | 'any'
  stopIds?: string[]
  lines?: LineId[]
  /** Which moment it fits best. */
  modes: Mode[]
  /** One short line on the card. */
  text: string
  /** Shown when the card is tapped to expand. */
  detail?: string
  /** Data year, shown on screen when the number can date (ridership etc.). */
  year?: number
  /** Every fact has a source. Empty string means "still needs one". */
  source: string
  tile?: string
}

export interface FareCard {
  id: string
  name: string
  /** MTA complex ID the card is tied to. */
  stationId: string
  tile: string
  story: string
}

export interface Find {
  /** Stop or card ID. */
  id: string
  kind: 'stop' | 'card'
  /** ISO date, yyyy-mm-dd, in the rider's time zone. */
  date: string
}

export interface Tile {
  /** Color for each character used in rows. */
  palette: Record<string, string>
  /** One string per tile row; one character per tile. */
  rows: string[]
}

export interface Arrival {
  line: LineId
  direction: 'N' | 'S'
  /** Plain-words headsign, like "Brooklyn" or "Uptown". */
  headsign: string
  minutes: number
  /** "right" | "down" | "up" | "left" arrow shown next to the bullet. */
  arrow: 'right' | 'down' | 'up' | 'left'
}

export interface LineStatus {
  line: LineId
  level: 'good' | 'delays' | 'serious'
  /** Plain words, no MTA jargon. */
  summary?: string
}
