#!/usr/bin/env node
// Builds src/data/stations.json from the MTA station list.
//
//   1. Download "MTA Subway Stations" as CSV from
//      https://data.ny.gov/Transportation/MTA-Subway-Stations/39hk-dx4f
//      and save it as data/mta/stations.csv
//   2. npm run import-stations
//
// One row per stop (475 without Staten Island Railway). Stops that share a
// Complex ID become one station, like 14 St-Union Sq.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseCsv } from './csv.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const rows = parseCsv(readFileSync(join(root, 'data/mta/stations.csv'), 'utf8')).filter((r) => r.Division !== 'SIR')

// Complexes whose stops have different names: the one name riders know it by.
const COMPLEX_NAMES = {
  601: '14 St-6 Av',
  605: '168 St',
  606: 'Court Sq',
  609: '42 St-Bryant Pk',
  611: 'Times Sq-42 St',
  612: 'Lexington Av/53 St',
  613: 'Lexington Av/59 St',
  615: '62 St-New Utrecht Av',
  616: 'Jackson Hts-Roosevelt Av',
  618: '14 St-8 Av',
  619: 'Broadway-Lafayette St',
  620: 'Borough Hall',
  622: 'Brooklyn Bridge-City Hall',
  624: 'World Trade Center',
  626: 'Franklin Av-Botanic Garden',
  629: 'Lorimer St-Metropolitan Av',
  635: 'South Ferry',
}

// The MTA lists every shuttle as "S". Tell them apart by stop ID.
const route = (r, stopId) => (r !== 'S' ? r : stopId.startsWith('S') ? 'FS' : stopId.startsWith('H') ? 'H' : 'GS')

const byComplex = new Map()
for (const r of rows) {
  const id = r['Complex ID']
  const stop = r['GTFS Stop ID']
  const s = byComplex.get(id) ?? { id, names: [], lines: [], stopIds: [], lat: [], lon: [], borough: r.Borough }
  s.names.push(r['Stop Name'])
  for (const l of r['Daytime Routes'].split(/\s+/).filter(Boolean).map((l) => route(l, stop))) if (!s.lines.includes(l)) s.lines.push(l)
  s.stopIds.push(stop)
  s.dirs ??= {}
  s.dirs[stop] = [r['North Direction Label'], r['South Direction Label']]
  s.lat.push(Number(r['GTFS Latitude']))
  s.lon.push(Number(r['GTFS Longitude']))
  byComplex.set(id, s)
}

// Bullet order: lettered lines, then numbered, then shuttles (14 St-Union Sq
// reads L N Q R W 4 5 6, as in the mockups).
const ORDER = 'A C E B D F M G J Z L N Q R W 1 2 3 4 5 6 7 GS FS H'.split(' ')
const byOrder = (a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)

const avg = (xs) => Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 1e6) / 1e6
const stations = [...byComplex.values()].map((s) => ({
  id: s.id,
  name: COMPLEX_NAMES[s.id] ?? s.names[0],
  lines: [...s.lines].sort(byOrder),
  stopIds: s.stopIds,
  lat: avg(s.lat),
  lon: avg(s.lon),
  borough: s.borough,
  // Plain-words direction for each platform: [northbound, southbound].
  dirs: s.dirs,
}))
stations.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
writeFileSync(join(root, 'src/data/stations.json'), JSON.stringify(stations, null, 1) + '\n')
console.log(`stops ${rows.length}, stations ${stations.length}`)
