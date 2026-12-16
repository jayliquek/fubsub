import type { Fact, Tile } from '../data/types'
import art from '../data/fact-art.json'
import tiles from '../data/tiles.json'

const pictures = art as Record<string, Tile>
const table = tiles as Record<string, Tile>

/**
 * The fact's own picture: a hand-drawn tile scene of what the fact is about
 * (built by scripts/fact-art). Falls back to the fact's shared tile.
 */
export function factArt(f: Fact): Tile {
  return pictures[f.id] ?? table[f.tile ?? 'bare-wall'] ?? table['bare-wall']
}
