// Shapes of the plain JSON content files. The spec keeps content as data so the
// iPhone app can load the same files; keep these types free of React.

export type LineId =
  | '1' | '2' | '3' | '4' | '5' | '6' | '7'
  | 'A' | 'C' | 'E' | 'B' | 'D' | 'F' | 'M'
  | 'G' | 'J' | 'Z' | 'L' | 'N' | 'Q' | 'R' | 'W'
  | 'GS' | 'FS' | 'H'

export type Mode = 'walking' | 'waiting' | 'riding'

export interface Station {
  /** MTA complex ID, or "stop-<first stop ID>" for a dataset station the MTA list lacks. */
  id: string
  name: string
  lines: LineId[]
  /** GTFS stop IDs (parent stops) that belong to this complex. */
  stopIds: string[]
  lat?: number
  lon?: number
  /** M, Bk, Q, Bx */
  borough?: string
  /** Per GTFS stop: MTA's plain-words labels for [northbound, southbound], like ["Manhattan", "Canarsie"]. */
  dirs?: Record<string, [string, string]>
}

export type FactStatus = 'Needs checking' | 'One source' | 'Two sources' | 'Seen in person'

export interface Fact {
  /** Made from the station and the first words of the fact. Finds are saved by it. */
  id: string
  /** Station as written in the dataset ("On the L", "Any station" included). */
  station?: string
  /** Where the fact applies. The app falls back station -> art -> line -> any. */
  scope: 'station' | 'line' | 'any'
  stopIds?: string[]
  lines?: LineId[]
  /** Which moment it fits best. */
  modes: Mode[]
  /** One short line on the card. */
  text: string
  /** Shown when the card is tapped to expand. */
  whereToLook?: string
  /** The set it counts toward ("3 of 5 found"). */
  set?: string
  type?: string
  priority: 'high' | 'medium' | 'low'
  status: FactStatus | string
  /** Data year, shown on screen when the number can date (ridership etc.). */
  year?: number
  /** Every fact has a source. */
  sources: string[]
  tile?: string
}

export interface FactSet {
  id: string
  name: string
  factIds: string[]
}

export interface FareCard {
  id: string
  name: string
  year?: number
  partner?: string
  picture: string
  tile: string
  whereYouFindIt: string
  /** Stops where "Found it" earns this card. */
  stopIds: string[]
  /** The story on the back of the card. */
  story: string
  sources: string[]
}

export interface Find {
  /** Stop, fact or card ID. */
  id: string
  kind: 'stop' | 'fact' | 'card'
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
