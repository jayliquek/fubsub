// Builds src/data/fact-art.json: one 32x32 tile picture per fact.
// Run: node scripts/fact-art/build.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { Pic, hash, rng } from './draw.mjs'
import a from './art-a.mjs'

const parts = [a]
for (const f of ['./art-b.mjs', './art-c.mjs']) {
  try { parts.push((await import(f)).default) } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e }
}
/**
 * Pictures are drawn 32x24, but fact cards are nearly square and crop to
 * fill. Grow each to 32x32 by continuing the top and bottom edges (sky up,
 * ground down), picking from the 3 edge rows so the extension stays textured.
 */
function squared(tile, seed) {
  const rand = rng(seed)
  const pad = (from) => {
    // Only the edge's background colors carry on, not the subject.
    const count = {}
    for (const ch of from.join('')) count[ch] = (count[ch] ?? 0) + 1
    const total = from.join('').length
    const main = Object.keys(count).sort((a, b) => count[b] - count[a])[0]
    return Array.from({ length: 4 }, () =>
      [...from[0]]
        .map((_, x) => {
          const ch = from[Math.floor(rand() * from.length)][x]
          return count[ch] / total >= 0.3 ? ch : main
        })
        .join(''),
    )
  }
  const rows = tile.rows
  return { palette: tile.palette, rows: [...pad(rows.slice(0, 3)), ...rows, ...pad(rows.slice(-3))] }
}

const arts = Object.assign({}, ...parts)
const facts = JSON.parse(readFileSync(new URL('../../src/data/facts.json', import.meta.url)))
const out = {}
const missing = []
for (const f of facts) {
  const draw = arts[f.id]
  if (!draw) { missing.push(f.id); continue }
  const p = new Pic('w', hash(f.id))
  draw(p)
  out[f.id] = squared(p.toTile(), hash(f.id))
}
const unknown = Object.keys(arts).filter((id) => !facts.some((f) => f.id === id))
writeFileSync(new URL('../../src/data/fact-art.json', import.meta.url), JSON.stringify(out) + '\n')
console.log(`${Object.keys(out).length} pictures, ${missing.length} facts without one${unknown.length ? `, unknown ids: ${unknown.join(', ')}` : ''}`)
