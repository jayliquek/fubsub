/**
 * Just enough of a protobuf reader for MTA GTFS-realtime trip updates.
 * Field numbers are from gtfs-realtime.proto. No dependencies.
 */

export interface LiveTrip {
  /** GTFS-rt trip_id, e.g. "123450_L..N" */
  id: string
  line: string
  dir: 'N' | 'S'
  /** Upcoming stops in order: [parent stop id, unix seconds]. Passed stops drop off. */
  stops: [string, number][]
}

class Reader {
  pos = 0
  buf: Uint8Array
  end: number
  constructor(buf: Uint8Array, end = buf.length) {
    this.buf = buf
    this.end = end
  }
  more() {
    return this.pos < this.end
  }
  varint(): number {
    let result = 0
    let shift = 0
    for (;;) {
      const b = this.buf[this.pos++]
      result += (b & 0x7f) * 2 ** shift
      if (b < 0x80) return result
      shift += 7
    }
  }
  tag() {
    const t = this.varint()
    return [Math.floor(t / 8), t & 7] as const
  }
  sub() {
    const len = this.varint()
    const r = new Reader(this.buf, this.pos + len)
    r.pos = this.pos
    this.pos += len
    return r
  }
  string() {
    const r = this.sub()
    return new TextDecoder().decode(this.buf.subarray(r.pos, r.end))
  }
  skip(wire: number) {
    if (wire === 0) this.varint()
    else if (wire === 1) this.pos += 8
    else if (wire === 2) {
      const len = this.varint()
      this.pos += len
    }
    else if (wire === 5) this.pos += 4
    else throw new Error(`wire type ${wire}`)
  }
}

function each(r: Reader, fn: (field: number, wire: number) => boolean | void) {
  while (r.more()) {
    const [f, w] = r.tag()
    if (!fn(f, w)) r.skip(w)
  }
}

function stopTimeEvent(r: Reader) {
  let time = 0
  each(r, (f, w) => {
    if (f === 2 && w === 0) return ((time = r.varint()), true)
  })
  return time
}

function tripUpdate(r: Reader): LiveTrip | null {
  let id = ''
  let line = ''
  const stops: [string, number][] = []
  each(r, (f, w) => {
    if (f === 1 && w === 2) {
      const t = r.sub()
      each(t, (tf, tw) => {
        if (tf === 1 && tw === 2) return ((id = t.string()), true)
        if (tf === 5 && tw === 2) return ((line = t.string()), true)
      })
      return true
    }
    if (f === 2 && w === 2) {
      const s = r.sub()
      let stop = ''
      let arr = 0
      let dep = 0
      each(s, (sf, sw) => {
        if (sf === 4 && sw === 2) return ((stop = s.string()), true)
        if (sf === 2 && sw === 2) return ((arr = stopTimeEvent(s.sub())), true)
        if (sf === 3 && sw === 2) return ((dep = stopTimeEvent(s.sub())), true)
      })
      if (stop) stops.push([stop, arr || dep])
      return true
    }
  })
  if (!id || !stops.length) return null
  const last = stops[stops.length - 1][0]
  const dir = (last.endsWith('N') ? 'N' : 'S') as 'N' | 'S'
  return { id, line, dir, stops: stops.map(([s, t]) => [s.replace(/[NS]$/, ''), t]) }
}

export function decodeFeed(bytes: Uint8Array): { at: number; trips: LiveTrip[] } {
  const r = new Reader(bytes)
  let at = 0
  const trips: LiveTrip[] = []
  each(r, (f, w) => {
    if (f === 1 && w === 2) {
      const h = r.sub()
      each(h, (hf, hw) => {
        if (hf === 3 && hw === 0) return ((at = h.varint()), true)
      })
      return true
    }
    if (f === 2 && w === 2) {
      const e = r.sub()
      each(e, (ef, ew) => {
        if (ef === 3 && ew === 2) {
          const t = tripUpdate(e.sub())
          if (t) trips.push(t)
          return true
        }
      })
      return true
    }
  })
  return { at, trips }
}

const BASE = 'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs'
/** Which MTA feed carries each line. */
export const FEED_OF: Record<string, string> = {
  '1': '', '2': '', '3': '', '4': '', '5': '', '6': '', '6X': '', '7': '', '7X': '', GS: '',
  A: '-ace', C: '-ace', E: '-ace', H: '-ace', FS: '-ace',
  B: '-bdfm', D: '-bdfm', F: '-bdfm', FX: '-bdfm', M: '-bdfm',
  G: '-g', J: '-jz', Z: '-jz', L: '-l',
  N: '-nqrw', Q: '-nqrw', R: '-nqrw', W: '-nqrw', SI: '-si',
}

export async function fetchLines(lines: string[]) {
  const feeds = [...new Set(lines.map((l) => FEED_OF[l]).filter((f) => f !== undefined))]
  const results = await Promise.all(
    feeds.map(async (suffix) => {
      const res = await fetch(BASE + suffix)
      if (!res.ok) throw new Error(`MTA feed ${suffix || '1-7'}: ${res.status}`)
      return decodeFeed(new Uint8Array(await res.arrayBuffer()))
    }),
  )
  const want = new Set(lines)
  return {
    at: Math.max(0, ...results.map((r) => r.at)),
    trips: results.flatMap((r) => r.trips).filter((t) => want.has(t.line)),
  }
}

// ---------- Route ----------

/**
 * GET /api/trains?lines=L,N,Q
 * Live trips for those lines from the MTA's free GTFS-realtime feeds,
 * as JSON the app can read. Cached at the edge for 15 seconds.
 */
export async function GET(request: Request) {
  const lines = (new URL(request.url).searchParams.get('lines') ?? '')
    .split(',')
    .map((l) => l.trim())
    .filter((l) => l in FEED_OF)
  if (!lines.length) return Response.json({ error: 'Pass ?lines=L,N' }, { status: 400 })
  try {
    const data = await fetchLines(lines)
    return Response.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=30' },
    })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
}
