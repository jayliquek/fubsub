import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { COLOR_ORDER, bulletInk, colorOf, inkOn, labelOf, minutesText, minutesUntil } from '../lib/trainColor'
import type { Arrival } from '../lib/transit'
import { FlipText } from './FlipText'

const keyOf = (a: Arrival) => `${a.line}-${a.dir}`

/**
 * Every arrival at once: a block per train color, uptown on the left and
 * downtown on the right, soonest first. The fewer trains, the bigger the
 * blocks (see .blocks in app.css).
 */
export function TrainBlocks({ arrivals, now }: { arrivals: Arrival[]; now: number }) {
  const groups = COLOR_ORDER.map((color) => {
    const mine = arrivals
      .filter((a) => colorOf(a.line) === color)
      // By the minute shown, then by name, so near ties don't keep swapping.
      .sort((a, b) => minutesUntil(a.at, now) - minutesUntil(b.at, now) || a.line.localeCompare(b.line))
    return { color, sides: [mine.filter((a) => a.dir === 'N'), mine.filter((a) => a.dir === 'S')].filter((s) => s.length) }
  }).filter((g) => g.sides.length)
  const rows = groups.reduce((n, g) => n + Math.max(...g.sides.map((s) => s.length)), 0)

  // When a train leaves and the rest close up, glide them to their new places.
  const root = useRef<HTMLDivElement>(null)
  const spots = useRef(new Map<string, { x: number; y: number }>())
  const order = groups.map((g) => g.sides.map((s) => s.map(keyOf).join()).join('|')).join('/')
  useLayoutEffect(() => {
    const next = new Map<string, { x: number; y: number }>()
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    root.current?.querySelectorAll<HTMLElement>('[data-train]').forEach((el) => {
      const key = el.dataset.train!
      const to = { x: el.offsetLeft, y: el.offsetTop }
      const from = spots.current.get(key)
      next.set(key, to)
      if (!still && from && (from.x !== to.x || from.y !== to.y)) {
        el.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' })
      }
    })
    spots.current = next
  }, [order])

  return (
    <div ref={root} className="blocks" style={{ '--rows': rows, '--groups': groups.length } as CSSProperties}>
      {groups.map(({ color, sides }) => (
        <div key={color} className="block" style={{ background: `var(${color})`, color: inkOn(color) }}>
          {sides.map((side, i) => (
            <ul key={i} className="block__side">
              {side.map((a) => (
                <li key={keyOf(a)} data-train={keyOf(a)} className="block__train">
                  <FlipText className="block__min" value={minutesText(a.at, now)} />
                  <span className="block__to">{a.headsign}</span>
                  <span className="block__bullet" style={{ background: inkOn(color), color: bulletInk(color) }} role="img" aria-label={`${labelOf(a.line)} train`}>
                    {labelOf(a.line)}
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </div>
  )
}
