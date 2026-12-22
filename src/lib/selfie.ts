import type { Tile } from '../data/types'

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
export function toTile(source: CanvasImageSource, width: number, height: number, mirror = true): Tile {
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
  const rows: string[] = []
  for (let y = 0; y < GRID; y++) {
    let row = ''
    for (let x = 0; x < GRID; x++) {
      const i = (y * GRID + x) * 4
      row += nearest(px[i], px[i + 1], px[i + 2])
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
}
export const selfieTile = (s: Selfie): Tile => ({ palette: PALETTE, rows: s.rows })
