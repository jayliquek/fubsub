#!/usr/bin/env node
// Turns CSV exports of Jay's two sheets into the app's JSON content files.
//
//   1. In each sheet's page, download the sheet as CSV:
//        "Subway fact dataset" -> Facts tab     -> data/sheets/facts.csv
//        "MetroCard collaborations" -> MetroCards tab -> data/sheets/metrocards.csv
//   2. npm run import-sheets
//
// Columns are found by their header names, so extra or reordered columns are fine.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(root, p), 'utf8')
const write = (p, data) => writeFileSync(join(root, p), JSON.stringify(data, null, 2) + '\n')

/** Small RFC 4180 CSV parser: quoted fields, doubled quotes, newlines in quotes. */
function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }
  const [header, ...body] = rows.filter((r) => r.some((v) => v.trim()))
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])))
}

const LINE_IDS = new Set('1 2 3 4 5 6 7 A C E B D F M G J Z L N Q R W'.split(' '))
const clean = (s) => s.replace(/^'/, '').trim()
const list = (s) =>
  clean(s)
    .split(',')
    .map((x) => clean(x))
    .filter(Boolean)
const parseLines = (s) =>
  list(s.replace(/^Lines? /, ''))
    .map((x) => (x === 'S' ? 'GS' : x))
    .filter((x) => LINE_IDS.has(x) || x === 'GS')
const slug = (s, words = 6) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, words)
    .join('-')
const url = (s) => (s.match(/\((https?:[^)]+)\)/)?.[1] ?? s.match(/https?:\S+/)?.[0] ?? '').trim()

// Tile picture for each kind of fact, until facts get their own art.
const TILE_BY_TYPE = {
  'Things to spot': 'union-sq-mosaic',
  'Secrets and lost places': 'union-sq-frieze',
  'How it works': 'l-computer',
}
const TILE_OVERRIDES = {
  '14-st-union-sq-there-s-a-sealed-platform-behind': 'union-sq-frieze',
  'on-the-l-this-was-the-first-subway-line': 'l-computer',
}
const MODE = { Walking: 'walking', Waiting: 'waiting', Riding: 'riding' }

// ---------- Facts ----------
const factRows = parseCsv(read('data/sheets/facts.csv'))
const facts = factRows.map((r) => {
  const ids = r['MTA stop IDs']
  const id = slug(`${r.Station} ${r.Fact}`, 9)
  const fact = {
    id,
    station: r.Station,
    scope: ids === 'All' ? 'any' : /^Lines? /.test(ids) ? 'line' : 'station',
    modes: [MODE[r.Moment] ?? 'waiting'],
    text: r.Fact,
    whereToLook: r['Where to look'] || undefined,
    set: r.Set || undefined,
    type: r.Type || undefined,
    priority: (r.Priority || 'Medium').toLowerCase(),
    status: r.Status || 'One source',
    sources: [url(r.Source), url(r['Second source'])].filter(Boolean),
    tile: TILE_OVERRIDES[id] ?? TILE_BY_TYPE[r.Type] ?? 'union-sq-mosaic',
  }
  if (fact.scope === 'station') {
    fact.stopIds = list(ids)
    const lines = parseLines(r.Lines)
    if (lines.length) fact.lines = lines // which trains it applies to, for rides
  }
  if (fact.scope === 'line') fact.lines = parseLines(ids)
  return fact
})
const dupes = facts.filter((f, i) => facts.findIndex((g) => g.id === f.id) !== i)
if (dupes.length) throw new Error(`Duplicate fact ids: ${dupes.map((d) => d.id).join(', ')}`)
write('src/data/facts.json', facts)

// ---------- Sets ----------
const sets = [...new Set(facts.map((f) => f.set).filter(Boolean))].map((name) => ({
  id: slug(name),
  name,
  factIds: facts.filter((f) => f.set === name).map((f) => f.id),
}))
write('src/data/sets.json', sets)

// ---------- Stations named in the dataset ----------
// The full MTA station list (475 entries) replaces this once it is imported.
const SHARED_NAMES = new Set(['14 St', '23 St', '28 St', '33 St', '50 St', '59 St', '72 St', '86 St', '96 St', '103 St', '110 St', '116 St', '125 St', 'Canal St', 'Chambers St', 'Spring St', 'Prince St'])
const notAStation = /^(On |Any |Between |Chambers St and )/
const stations = []
for (const f of facts) {
  if (f.scope !== 'station' || notAStation.test(f.station)) continue
  // Some names belong to several separate stations (28 St on the 6 and on the
  // R/W). For those, only a shared stop ID makes two rows the same station.
  const lines = parseLines(factRows.find((r) => r.Fact === f.text).Lines)
  const shared = SHARED_NAMES.has(f.station)
  const found = stations.find((s) =>
    shared ? s.name.startsWith(f.station) && s.stopIds.some((id) => f.stopIds.includes(id)) : s.name === f.station,
  )
  const clash = shared && !found && stations.some((s) => s.name.startsWith(f.station))
  if (clash) {
    stations.push({ id: `stop-${f.stopIds[0]}`, name: `${f.station} (${lines.join(', ')})`, lines, stopIds: [...f.stopIds] })
  } else if (found) {
    for (const s of f.stopIds) if (!found.stopIds.includes(s)) found.stopIds.push(s)
    for (const l of lines) if (!found.lines.includes(l)) found.lines.push(l)
  } else {
    stations.push({ id: `stop-${f.stopIds[0]}`, name: f.station, lines, stopIds: [...f.stopIds] })
  }
}
write('src/data/stations-from-dataset.json', stations)

// ---------- Fare cards (P0: found by visiting a station) ----------
const TILE_BY_PICTURE = {
  Clock: 'card-clock',
  Skylight: 'card-skylight',
  Tunnel: 'card-tunnel',
  Skateboard: 'card-skateboard',
  'Question mark': 'card-question',
  Record: 'card-record',
  Sword: 'card-sword',
  Planet: 'card-planet',
  Microphone: 'card-microphone',
  Guitar: 'card-guitar',
  Heart: 'card-heart',
  Boombox: 'card-boombox',
  Bow: 'card-bow',
  Headphones: 'card-headphones',
  'Speech bubble': 'card-bubble',
}
const cards = parseCsv(read('data/sheets/metrocards.csv'))
  .filter((r) => r.Release === 'P0' && r['How you find it'] === 'Visit a station')
  .map((r) => ({
    id: `card-${slug(r.Card, 4)}`,
    name: r.Card,
    year: Number(r.Year) || undefined,
    partner: r.Partner || undefined,
    picture: r['Tile picture'],
    tile: TILE_BY_PICTURE[r['Tile picture']] ?? 'card-ticket',
    whereYouFindIt: r['Where you find it'],
    stopIds: list(r['MTA stop IDs']),
    story: r['Card back'],
    sources: [url(r['Station source']), url(r.Source)].filter((v, i, a) => v && a.indexOf(v) === i),
  }))
write('src/data/cards.json', cards)

console.log(`facts ${facts.length}, sets ${sets.length}, stations ${stations.length}, cards ${cards.length}`)
