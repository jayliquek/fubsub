// Tiny drawing kit for 32x24 tile pictures. Each cell is one palette letter.

export const W = 32
export const H = 24

export const PALETTE = {
  w: '#f7f5ef', // white tile
  c: '#ece2c4', // cream
  e: '#d8c4a4', // beige
  t: '#c49a6c', // tan
  r: '#b5653b', // terracotta
  n: '#7a4a2e', // brown
  d: '#3e2a20', // dark brown
  k: '#141414', // black
  g: '#8c8c8c', // gray
  i: '#c9c9c9', // light gray
  s: '#4a4a4a', // slate
  b: '#1d2b6b', // navy
  B: '#2d4fa3', // blue
  l: '#7fb0e6', // light blue
  G: '#2e7d4f', // green
  m: '#7cc48a', // light green
  y: '#e8b43a', // yellow
  a: '#c9952b', // gold
  o: '#e07b2a', // orange
  R: '#c0392b', // red
  p: '#e58fb0', // pink
  v: '#6b4fa0', // purple
  h: '#e9b48f', // skin
  q: '#2a9d9a', // teal
}

/** Small deterministic random, so the same picture builds the same way. */
export function rng(seed) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return ((s >>> 0) % 10000) / 10000
  }
}

export function hash(str) {
  let h = 2166136261
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

const FONT = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'],
  J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'], O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'], Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'], W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['110', '001', '010', '100', '111'],
  3: ['110', '001', '010', '001', '110'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '110', '001', '110'],
  6: ['011', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'],
  9: ['111', '101', '111', '001', '110'], '/': ['001', '001', '010', '100', '100'], ':': ['000', '010', '000', '010', '000'],
  '%': ['101', '001', '010', '100', '101'], '?': ['110', '001', '010', '000', '010'], ',': ['000', '000', '000', '010', '100'],
  '.': ['000', '000', '000', '000', '010'], '-': ['000', '000', '111', '000', '000'], ' ': ['000', '000', '000', '000', '000'],
}

export class Pic {
  constructor(bg = 'w', seed = 1) {
    this.g = Array.from({ length: H }, () => Array(W).fill(bg))
    this.rand = rng(seed)
  }
  set(x, y, c) {
    x = Math.round(x)
    y = Math.round(y)
    if (c && c !== '.' && x >= 0 && y >= 0 && x < W && y < H) this.g[y][x] = c
    return this
  }
  get(x, y) {
    return this.g[y]?.[x]
  }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c)
    return this
  }
  frame(x, y, w, h, c) {
    for (let i = 0; i < w; i++) this.set(x + i, y, c).set(x + i, y + h - 1, c)
    for (let j = 0; j < h; j++) this.set(x, y + j, c).set(x + w - 1, y + j, c)
    return this
  }
  hline(x, y, w, c) {
    return this.rect(x, y, w, 1, c)
  }
  vline(x, y, h, c) {
    return this.rect(x, y, 1, h, c)
  }
  line(x0, y0, x1, y1, c) {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0)
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1
    let err = dx + dy
    for (;;) {
      this.set(x0, y0, c)
      if (x0 === x1 && y0 === y1) break
      const e2 = 2 * err
      if (e2 >= dy) { err += dy; x0 += sx }
      if (e2 <= dx) { err += dx; y0 += sy }
    }
    return this
  }
  disc(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.set(cx + x, cy + y, c)
    return this
  }
  ring(cx, cy, r, c) {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = x * x + y * y
        if (d <= r * r + r * 0.6 && d > (r - 1) * (r - 1) + (r - 1) * 0.6) this.set(cx + x, cy + y, c)
      }
    return this
  }
  /** Draw ASCII art; '.' and ' ' are see-through. */
  spr(x, y, rows, map = {}) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && ch !== ' ' && this.set(x + i, y + j, map[ch] ?? ch)))
    return this
  }
  /** Same art, mirrored left to right. */
  sprFlip(x, y, rows, map = {}) {
    return this.spr(x, y, rows.map((r) => [...r].reverse().join('')), map)
  }
  text(x, y, str, c) {
    let cx = x
    for (const ch of String(str).toUpperCase()) {
      const g = FONT[ch] ?? FONT[' ']
      g.forEach((row, j) => [...row].forEach((b, i) => b === '1' && this.set(cx + i, y + j, c)))
      cx += 4
    }
    return this
  }
  textWidth(str) {
    return String(str).length * 4 - 1
  }
  textCenter(y, str, c) {
    return this.text(Math.floor((W - this.textWidth(str)) / 2), y, str, c)
  }
  /** Scatter a second color over cells of one color, like an uneven tile wall. */
  speckle(on, c, amount = 0.12) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (this.g[y][x] === on && this.rand() < amount) this.g[y][x] = c
    return this
  }
  /** A subway frieze band: two edge lines and a repeating motif. */
  frieze(y, edge, fill, motif, every = 3) {
    this.hline(0, y, W, edge).hline(0, y + 1, W, fill).hline(0, y + 2, W, fill).hline(0, y + 3, W, edge)
    for (let x = 1; x < W; x += every) this.set(x, y + 1, motif).set(x, y + 2, motif)
    return this
  }
  toTile() {
    const rows = this.g.map((r) => r.join(''))
    const used = new Set(rows.join(''))
    const palette = Object.fromEntries([...used].map((ch) => [ch, PALETTE[ch]]))
    return { palette, rows }
  }
}
