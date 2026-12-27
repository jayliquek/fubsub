import type { Tile } from '../data/types'
import lines from '../data/lines.json'

/**
 * Selfie → mosaic, all on the phone. The camera frame is cropped square,
 * shrunk to GRID×GRID and each pixel snapped to the nearest tile color.
 * Only the tile grid (about 1 KB) is kept; the photo is never stored or sent.
 */
export const GRID = 32

/** Station-tile colors, with warm tones so faces read. One letter each. */
export const PALETTE: Record<string, string> = {
  w: '#f7f5ef', // white tile
  c: '#ece2c4', // cream
  e: '#d8c4a4', // beige
  t: '#c49a6c', // tan
  r: '#b5653b', // terracotta
  n: '#7a4a2e', // brown
  d: '#3e2a20', // dark brown
  k: '#141414', // black
  g: '#8c8c8c', // gray
  s: '#4a4a4a', // slate
  b: '#1d2b6b', // navy
  B: '#2d4fa3', // blue (A C E)
  l: '#7fb0e6', // light blue
  G: '#2e7d4f', // green (4 5 6)
  y: '#e8b43a', // yellow (N Q R W)
  R: '#c0392b', // red (1 2 3)
}

const entries = Object.entries(PALETTE).map(([ch, hex]) => {
  const n = parseInt(hex.slice(1), 16)
  return { ch, r: n >> 16, g: (n >> 8) & 0xff, b: n & 0xff }
})

/** Nearest palette color, weighted roughly to how eyes see difference. */
function nearest(r: number, g: number, b: number) {
  let best = entries[0]
  let bestD = Infinity
  for (const e of entries) {
    const rm = (r + e.r) / 2
    const dr = r - e.r
    const dg = g - e.g
    const db = b - e.b
    const d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db
    if (d < bestD) [best, bestD] = [e, d]
  }
  return best.ch
}

/** Draw the centre square of a video or image, mirrored for selfies, into a GRID×GRID tile. */
export function toTile(source: CanvasImageSource, width: number, height: number, mirror = true, mono = false): Tile {
  const canvas = document.createElement('canvas')
  canvas.width = GRID
  canvas.height = GRID
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const side = Math.min(width, height)
  const sx = (width - side) / 2
  const sy = (height - side) / 2
  if (mirror) {
    ctx.translate(GRID, 0)
    ctx.scale(-1, 1)
  }
  // A little extra contrast keeps features from going muddy at 32 tiles.
  ctx.filter = 'contrast(1.25) saturate(1.15)'
  ctx.drawImage(source, sx, sy, side, side, 0, 0, GRID, GRID)
  const px = ctx.getImageData(0, 0, GRID, GRID).data
  // In one hue, only light and dark are left, so stretch them to use every shade.
  const ls: number[] = []
  for (let i = 0; i < px.length; i += 4) ls.push(luma(px[i], px[i + 1], px[i + 2]))
  const sorted = mono ? [...ls].sort((a, b) => a - b) : []
  const lo = mono ? sorted[Math.floor(sorted.length * 0.03)] : 0
  const hi = mono ? sorted[Math.floor(sorted.length * 0.97)] : 255
  const span = Math.max(24, hi - lo)
  const rows: string[] = []
  for (let y = 0; y < GRID; y++) {
    let row = ''
    for (let x = 0; x < GRID; x++) {
      const i = (y * GRID + x) * 4
      row += mono ? level(Math.max(0, Math.min(255, ((ls[y * GRID + x] - lo) / span) * 255))) : nearest(px[i], px[i + 1], px[i + 2])
    }
    rows.push(row)
  }
  return { palette: PALETTE, rows }
}

/** Saved selfies keep only the letters; the palette is shared. */
export interface Selfie {
  /** A selfie, or the station name tablet used when you skip the photo. */
  kind?: 'selfie' | 'tablet'
  /** Set when the photo was taken with a fact's find. */
  factId?: string
  date: string
  stationId: string
  rows: string[]
  /** The line color the photo is drawn in, as #rrggbb. Older photos have none. */
  hue?: string
}

/** Subway line colors, same as the --line-* tokens. */
const LINE_HEX: Record<string, string> = {
  '--line-123': '#ee352e',
  '--line-456': '#00933c',
  '--line-7': '#b933ad',
  '--line-ace': '#0039a6',
  '--line-bdfm': '#ff6319',
  '--line-g': '#6cbe45',
  '--line-jz': '#996633',
  '--line-l': '#a7a9ac',
  '--line-nqrw': '#fccc0a',
  '--line-s': '#808183',
}
const LEVELS = 8
const hexOf = (n: number[]) => '#' + n.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
const rgbOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 0xff, n & 0xff]
}
const shadeCache = new Map<string, Record<string, string>>()
/** Eight tiles from deep shadow to near white, all one line color. Letters '0'–'7'. */
export function shades(hue: string): Record<string, string> {
  const hit = shadeCache.get(hue)
  if (hit) return hit
  const c = rgbOf(hue)
  const out: Record<string, string> = {}
  for (let i = 0; i < LEVELS; i++) {
    const t = i / (LEVELS - 1)
    // Lower half: from near black up to the line color. Upper half: on to a pale tint.
    const rgb = t < 0.5 ? c.map((v) => 14 + (v - 14) * (0.2 + 1.6 * t)) : c.map((v) => v + (250 - v) * ((t - 0.5) / 0.5) * 0.88)
    out[String(i)] = hexOf(rgb)
  }
  shadeCache.set(hue, out)
  return out
}
const luma = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b
const level = (l: number) => String(Math.min(LEVELS - 1, Math.round((l / 255) * (LEVELS - 1))))

/** The line colors a station is served by, each once, in the station's line order. */
export function stationHues(lines: string[]): string[] {
  const hues = [...new Set(lines.map((l) => LINE_HEX[lineToken(l)]).filter(Boolean))]
  // The gray lines (L, shuttles) go last, so a colorful hue leads.
  const gray = (h: string) => h === LINE_HEX['--line-l'] || h === LINE_HEX['--line-s']
  return [...hues.filter((h) => !gray(h)), ...hues.filter(gray)]
}
/**
 * The hue for a new photo here. A one-color station always uses its line;
 * where several colors stop, each photo takes the next one so they differ.
 */
export function nextHue(lines: string[], before: Selfie[], stationId: string): string {
  const hues = stationHues(lines)
  if (!hues.length) return LINE_HEX['--line-s']
  const taken = before.filter((s) => s.stationId === stationId && s.kind !== 'tablet').length
  return hues[taken % hues.length]
}

const lineToken = (line: string) => (lines as Record<string, { color: string }>)[line]?.color ?? ''

/** Turn a full-color tile into the eight shades of one hue. */
export function tint(rows: string[], hue: string): Tile {
  const pal = shades(hue)
  return {
    palette: pal,
    rows: rows.map((row) =>
      [...row]
        .map((ch) => {
          if (pal[ch]) return ch
          const [r, g, b] = rgbOf(PALETTE[ch] ?? '#808080')
          return level(luma(r, g, b))
        })
        .join(''),
    ),
  }
}

/**
 * A saved photo as tiles. New photos carry their hue. Older ones, saved in
 * full color, are shown in their station's first line color.
 */
export function selfieTile(s: Selfie, stationLines?: string[]): Tile {
  if (s.kind === 'tablet') return { palette: PALETTE, rows: s.rows }
  const hue = s.hue ?? stationHues(stationLines ?? [])[0]
  return hue ? tint(s.rows, hue) : { palette: PALETTE, rows: s.rows }
}

/** The live viewfinder and the saved photo: the camera frame in one hue. */
export function toHueTile(source: CanvasImageSource, width: number, height: number, hue: string, mirror = true): Tile {
  return { palette: shades(hue), rows: toTile(source, width, height, mirror, true).rows }
}
