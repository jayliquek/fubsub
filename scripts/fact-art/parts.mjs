// Reusable pieces for the fact pictures.

/** Standing person, 5x9. Colors: head, shirt, pants. */
export function person(p, x, y, shirt = 'B', pants = 's', skin = 'h', hair = 'd') {
  return p.spr(x, y, [
    '.HHH.',
    '.FFF.',
    '..F..',
    'SSSSS',
    'S.S.S',
    '.SSS.',
    '.P.P.',
    '.P.P.',
    '.k.k.',
  ], { H: hair, F: skin, S: shirt, P: pants })
}

/** Small person, 3x6. */
export function mini(p, x, y, shirt = 'R', skin = 'h') {
  return p.spr(x, y, ['.F.', 'SSS', 'SSS', '.S.', 'P.P', 'P.P'], { F: skin, S: shirt, P: 's' })
}

/** Subway car from the side. */
export function train(p, x, y, w = 22, body = 'i', bullet = null, bulletText = 'k') {
  p.rect(x, y, w, 8, body)
  p.hline(x, y, w, 'g').hline(x, y + 7, w, 'g')
  for (let i = x + 2; i < x + w - 2; i += 5) p.rect(i, y + 2, 3, 2, 'l')
  p.rect(x + Math.floor(w / 2) - 1, y + 2, 2, 5, 's')
  p.set(x + 3, y + 8, 'k').set(x + 4, y + 8, 'k').set(x + w - 5, y + 8, 'k').set(x + w - 4, y + 8, 'k')
  if (bullet) p.disc(x + w - 3, y + 5, 1, bullet)
  return p
}

/** Front of a subway car, 12x12. */
export function trainFront(p, x, y, bullet = 'g', glyph = null) {
  p.spr(x, y, [
    '.iiiiiiiiii.',
    'iggggggggggi',
    'illlliilllli',
    'illlliilllli',
    'illlliilllli',
    'iiiiiiiiiiii',
    'iyiiiBBiiiyi',
    'iiiiiBBiiiii',
    'iiiiiiiiiiii',
    'iggggggggggi',
    '.kk......kk.',
    'gggggggggggg',
  ], { B: bullet })
  if (glyph) p.text(x + 5, y + 6, glyph, 'w')
  return p
}

/** Eagle with spread wings, 15x9. */
export function eagle(p, x, y, c = 'r', dark = 'n') {
  return p.spr(x, y, [
    'CC...........CC',
    'CCC....D....CCC',
    '.CCCC.DDy.CCCC.',
    '..CCCCCDCCCCC..',
    '...CCCCCCCCC...',
    '.....CCCCC.....',
    '......CCC......',
    '.....DD.DD.....',
    '.....D...D.....',
  ], { C: c, D: dark })
}

/** Round clock face with hands. */
export function clock(p, cx, cy, r, face = 'w', rim = 'k', hand = 'k', h = [0, -1], m = [1, 0]) {
  p.disc(cx, cy, r, face).ring(cx, cy, r, rim)
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) p.set(cx + dx * (r - 2), cy + dy * (r - 2), rim)
  p.line(cx, cy, cx + h[0] * Math.floor(r * 0.45), cy + h[1] * Math.floor(r * 0.45), hand)
  p.line(cx, cy, cx + m[0] * (r - 2), cy + m[1] * (r - 2), hand)
  return p.set(cx, cy, 'R')
}

/** Arched doorway, bricked or sealed. */
export function doorway(p, x, y, w, h, frame = 'r', inside = 'k') {
  p.rect(x, y + 2, w, h - 2, frame)
  p.rect(x + 1, y + 1, w - 2, 1, frame)
  p.rect(x + 1, y + 3, w - 2, h - 3, inside)
  p.rect(x + 2, y + 2, w - 4, 1, inside)
  return p
}

/** Brick fill: rows of offset bricks. */
export function bricks(p, x, y, w, h, brick = 'r', mortar = 'e') {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const row = j % 2
      const edge = j % 2 === 0 ? (i + row * 2) % 4 === 3 : (i + 2) % 4 === 3
      p.set(x + i, y + j, j % 3 === 2 || edge ? mortar : brick)
    }
  return p
}

/** Little bird, 5x4. */
export function bird(p, x, y, body = 'B', wing = 'b', beak = 'y') {
  return p.spr(x, y, ['.BB..', 'BWBBY', '.BBB.', '..k..'], { B: body, W: wing, Y: beak })
}

/** A small sun. */
export function sun(p, cx, cy, r = 3, c = 'y', ray = 'o') {
  p.disc(cx, cy, r, c)
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) p.set(cx + dx * (r + 2), cy + dy * (r + 2), ray)
  return p
}

/** Tree: round top, trunk. */
export function tree(p, x, y, r = 3, leaf = 'G', trunk = 'n') {
  p.rect(x, y + r, 1, r + 2, trunk)
  return p.disc(x, y, r, leaf)
}

/** Waves along a row. */
export function waves(p, y, c = 'B', foam = 'l', from = 0) {
  for (let x = 0; x < 32; x++) {
    p.set(x, y + ((x + from) % 4 === 0 ? 0 : 1), foam)
    for (let j = y + 2; j < 24; j++) p.set(x, j, c)
  }
  return p
}
