import lines from '../data/lines.json'
import type { LineId } from '../data/types'

const table = lines as Record<string, { color: string; darkText: boolean; label?: string }>

/** Colors from top to bottom. Fixed, so a block never moves when times refresh. */
export const COLOR_ORDER = ['--line-123', '--line-456', '--line-7', '--line-ace', '--line-bdfm', '--line-nqrw', '--line-g', '--line-jz', '--line-l', '--line-s']
/** White is hard to read at arm's length on these, so the big times go dark. */
const DARK_TEXT = new Set(['--line-bdfm', '--line-g', '--line-nqrw', '--line-l'])

export const colorOf = (line: LineId) => table[line].color
export const labelOf = (line: LineId) => table[line].label ?? line
export const inkOn = (color: string) => (DARK_TEXT.has(color) ? 'var(--color-text-on-light)' : 'var(--color-text)')
/** Letter color inside a bullet that sits on a block: the bullet is the ink, so the letter is the reverse. */
export const bulletInk = (color: string) => (DARK_TEXT.has(color) ? '#fff' : `var(${color})`)

export const minutesUntil = (at: number, now: number) => Math.max(0, Math.round((at - now) / 60))
export const minutesText = (at: number, now: number) => (minutesUntil(at, now) === 0 ? 'Now' : `${minutesUntil(at, now)}m`)
