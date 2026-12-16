import lines from '../data/lines.json'
import type { LineId } from '../data/types'

type LineInfo = { color: string; darkText: boolean; label?: string }
const table = lines as Record<string, LineInfo>

export function LineBullet({ line, size = 'md' }: { line: LineId; size?: 'xs' | 'sm' | 'md' | 'lg' }) {
  const info = table[line]
  return (
    <span
      className={`bullet bullet--${size}`}
      style={{ background: `var(${info.color})`, color: info.darkText ? 'var(--color-text-on-light)' : '#fff' }}
      aria-label={`${info.label ?? line} train`}
      role="img"
    >
      {info.label ?? line}
    </span>
  )
}
