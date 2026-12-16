import type { Tile } from '../data/types'
import { GRID, PALETTE } from './selfie'

/**
 * A station name tablet in tiles, for check-ins without a selfie: the name
 * in black on white tile inside a colored frieze border, like the mosaic
 * name signs on subway walls. Built from the name, so every station's differs.
 */

// 3×5 pixel font. Each glyph is 5 rows of 3 bits.
const FONT: Record<string, string[]> = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'],
  J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'], O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'], Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'], W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['110', '001', '010', '100', '111'],
  '3': ['110', '001', '010', '001', '110'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '110', '001', '110'],
  '6': ['011', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '110'], '/': ['001', '001', '010', '100', '100'], '&': ['010', '101', '010', '101', '011'],
  '.': ['000', '000', '000', '000', '010'], "'": ['010', '010', '000', '000', '000'],
}

/** Border color by line group, so the frieze hints at the trains there. */
const BORDER: Record<string, string> = {
  '1': 'R', '2': 'R', '3': 'R', '4': 'G', '5': 'G', '6': 'G', A: 'B', C: 'B', E: 'B',
  N: 'y', Q: 'y', R: 'y', W: 'y', B: 'r', D: 'r', F: 'r', M: 'r', L: 'g', G: 'G', J: 'n', Z: 'n', '7': 'r',
}

/** Up to 3 lines of 6 characters, wrapped on words. */
function wrap(name: string) {
  const words = name
    .toUpperCase()
    .replace(/-/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.slice(0, 6))
  const lines: string[] = []
  for (const w of words) {
    const last = lines[lines.length - 1]
    if (last != null && last.length + 1 + w.length <= 6) lines[lines.length - 1] = `${last} ${w}`
    else lines.push(w)
    if (lines.length > 3) break
  }
  return lines.slice(0, 3)
}

export function nameTablet(name: string, lines: string[]): Tile {
  const g: string[][] = Array.from({ length: GRID }, () => Array(GRID).fill('w'))
  const edge = BORDER[lines[0]] ?? 'b'
  // Frieze: 3-tile border with a checker inner band.
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) {
      const d = Math.min(x, y, GRID - 1 - x, GRID - 1 - y)
      if (d < 2) g[y][x] = edge
      else if (d === 2) g[y][x] = (x + y) % 2 ? 'c' : edge
      else if (d === 3) g[y][x] = 'c'
    }
  const text = wrap(name)
  const top = Math.round((GRID - (text.length * 6 - 1)) / 2)
  text.forEach((line, li) => {
    const width = line.length * 4 - 1
    const left = Math.round((GRID - width) / 2)
    ;[...line].forEach((ch, ci) => {
      const glyph = FONT[ch]
      if (!glyph) return
      glyph.forEach((row, ry) =>
        [...row].forEach((bit, rx) => {
          if (bit === '1') g[top + li * 6 + ry][left + ci * 4 + rx] = 'k'
        }),
      )
    })
  })
  return { palette: PALETTE, rows: g.map((r) => r.join('')) }
}
