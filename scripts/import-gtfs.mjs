/**
 * Builds src/data/routes.json from the MTA's static subway GTFS:
 * for every line and direction, the common stop patterns (in order),
 * typical travel time to each stop, and a simplified track shape.
 *
 *   npm run import-gtfs            # downloads the feed
 *   npm run import-gtfs -- path/to/gtfs_subway.zip
 *
 * The feed is free and needs no key:
 * https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip
 */
import { execFileSync } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createInterface } from 'node:readline'
import { join } from 'node:path'
import { parseCsv } from './csv.mjs'

const FEED_URL = 'https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip'
const work = join('data', 'mta', 'gtfs')
mkdirSync(work, { recursive: true })

let zip = process.argv[2]
if (!zip) {
  zip = join(work, 'gtfs_subway.zip')
  const res = await fetch(FEED_URL)
  if (!res.ok) throw new Error(`GTFS download failed: ${res.status}`)
  writeFileSync(zip, Buffer.from(await res.arrayBuffer()))
}
execFileSync('unzip', ['-oq', zip, '-d', work])

async function table(name) {
  return parseCsv(await readFile(join(work, name), 'utf8'))
}

const routes = await table('routes.txt')
const trips = await table('trips.txt')
const tripById = new Map(trips.map((t) => [t.trip_id, t]))

// stop_times is big; stream it and keep only the stop list and times per trip.
const seqs = new Map() // trip_id -> [{stop, t, seq}]
const rl = createInterface({ input: createReadStream(join(work, 'stop_times.txt')) })
let header = null
for await (const line of rl) {
  const cells = line.split(',')
  if (!header) {
    header = Object.fromEntries(cells.map((h, i) => [h.trim(), i]))
    continue
  }
  const id = cells[header.trip_id]
  if (!seqs.has(id)) seqs.set(id, [])
  const [h, m, s] = cells[header.departure_time].split(':').map(Number)
  seqs.get(id).push({
    stop: cells[header.stop_id].replace(/[NS]$/, ''),
    t: h * 3600 + m * 60 + s,
    seq: Number(cells[header.stop_sequence]),
  })
}

// Group trips by line + direction + exact stop list.
const groups = new Map()
for (const [tripId, list] of seqs) {
  const trip = tripById.get(tripId)
  if (!trip) continue
  list.sort((a, b) => a.seq - b.seq)
  const stops = list.map((x) => x.stop)
  const key = `${trip.route_id}|${trip.direction_id}|${stops.join(' ')}`
  let g = groups.get(key)
  if (!g) {
    g = { route: trip.route_id, dir: Number(trip.direction_id), stops, headsigns: new Map(), shapes: new Map(), gaps: stops.map(() => []), trips: 0 }
    groups.set(key, g)
  }
  g.trips++
  g.headsigns.set(trip.trip_headsign, (g.headsigns.get(trip.trip_headsign) ?? 0) + 1)
  if (trip.shape_id) g.shapes.set(trip.shape_id, (g.shapes.get(trip.shape_id) ?? 0) + 1)
  list.forEach((x, i) => g.gaps[i].push(x.t - list[0].t))
}

const top = (m) => [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}

// Keep the common patterns: any covering ≥3% of a line-direction's trips,
// and always the single most common one.
const byLineDir = new Map()
for (const g of groups.values()) {
  const k = `${g.route}|${g.dir}`
  if (!byLineDir.has(k)) byLineDir.set(k, [])
  byLineDir.get(k).push(g)
}

// Shapes: read and simplify only the ones we use.
const wantedShapes = new Set()
const kept = []
for (const list of byLineDir.values()) {
  list.sort((a, b) => b.trips - a.trips)
  const total = list.reduce((n, g) => n + g.trips, 0)
  const keep = list.filter((g, i) => i === 0 || g.trips / total >= 0.03).slice(0, 6)
  for (const g of keep) {
    g.shape = top(g.shapes)
    if (g.shape) wantedShapes.add(g.shape)
    kept.push(g)
  }
}

const shapePts = new Map()
for (const p of await table('shapes.txt')) {
  if (!wantedShapes.has(p.shape_id)) continue
  if (!shapePts.has(p.shape_id)) shapePts.set(p.shape_id, [])
  shapePts.get(p.shape_id).push([Number(p.shape_pt_sequence), Number(p.shape_pt_lat), Number(p.shape_pt_lon)])
}

function simplify(pts, eps) {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts[pts.length - 1]]
  let max = 0
  let idx = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const d = segDist(pts[i], a, b)
    if (d > max) [max, idx] = [d, i]
  }
  if (max <= eps) return [a, b]
  return [...simplify(pts.slice(0, idx + 1), eps).slice(0, -1), ...simplify(pts.slice(idx), eps)]
}
function segDist(p, a, b) {
  const [x, y, x1, y1, x2, y2] = [p[1], p[0], a[1], a[0], b[1], b[0]]
  const dx = x2 - x1
  const dy = y2 - y1
  const len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len)) : 0
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
}
// Google encoded polyline, precision 5.
function encode(pts) {
  let out = ''
  let [plat, plon] = [0, 0]
  for (const [lat, lon] of pts) {
    const [a, b] = [Math.round(lat * 1e5), Math.round(lon * 1e5)]
    out += enc(a - plat) + enc(b - plon)
    ;[plat, plon] = [a, b]
  }
  return out
}
function enc(v) {
  v = v < 0 ? ~(v << 1) : v << 1
  let s = ''
  while (v >= 0x20) {
    s += String.fromCharCode((0x20 | (v & 0x1f)) + 63)
    v >>= 5
  }
  return s + String.fromCharCode(v + 63)
}

const shapes = {}
for (const [id, pts] of shapePts) {
  pts.sort((a, b) => a[0] - b[0])
  shapes[id] = encode(simplify(pts.map(([, lat, lon]) => [lat, lon]), 0.00008))
}

const lines = {}
for (const r of routes) {
  const pats = kept.filter((g) => g.route === r.route_id)
  if (!pats.length) continue
  lines[r.route_id] = {
    name: r.route_long_name,
    color: `#${r.route_color || '808183'}`,
    patterns: pats.map((g) => ({
      dir: g.dir,
      to: top(g.headsigns),
      trips: g.trips,
      stops: g.stops,
      secs: g.gaps.map(median),
      shape: g.shape || null,
    })),
  }
}

const out = { source: FEED_URL, built: new Date().toISOString().slice(0, 10), lines, shapes }
writeFileSync('src/data/routes.json', JSON.stringify(out))
const n = Object.values(lines).reduce((k, l) => k + l.patterns.length, 0)
console.log(`routes.json: ${Object.keys(lines).length} lines, ${n} patterns, ${Object.keys(shapes).length} shapes`)
if (!existsSync('src/data/stations.json')) console.warn('Run npm run import-stations too.')
