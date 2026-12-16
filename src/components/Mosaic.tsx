import { useEffect, useMemo, useRef, useState } from 'react'
import tiles from '../data/tiles.json'
import type { Tile } from '../data/types'

const table = tiles as Record<string, Tile>

/** Tiny seeded hash so every tile keeps the same shade on every render. */
function jitter(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) & 0xff) / 255 - 0.5
}

function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + amount * 38)))
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 0xff)}, ${f(n & 0xff)})`
}

/**
 * The tile renderer. Draws a picture from tiles.json as ceramic tiles with
 * grout lines, and fills in tile by tile like a mosaic the first time it shows
 * (the spec's "photo loading" state). This is the one piece, with the screens,
 * that gets rebuilt for iPhone.
 */
export function Mosaic({
  tile,
  data: given,
  className,
  animate = true,
  label,
}: {
  /** A picture from tiles.json, or pass `data` (e.g. a selfie) instead. */
  tile?: string
  data?: Tile
  className?: string
  animate?: boolean
  label?: string
}) {
  const data = given ?? (tile ? table[tile] : undefined)
  const ref = useRef<HTMLCanvasElement>(null)
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [seed] = useState(() => (tile ?? 'selfie').length)

  const cells = useMemo(() => {
    if (!data) return []
    const out: { x: number; y: number; color: string; order: number }[] = []
    data.rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        const base = data.palette[ch] ?? '#000000'
        out.push({ x, y, color: shade(base, jitter(x, y, seed)), order: Math.abs(jitter(y, x, seed + 7)) })
      }),
    )
    return out
  }, [data, seed])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !data) return
    const cols = data.rows[0].length
    const rows = data.rows.length
    const cell = 12
    const gap = 1.4
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = cols * cell * dpr
    canvas.height = rows * cell * dpr
    const ctx = canvas.getContext('2d')!
    ctx.scale(dpr, dpr)
    ctx.fillStyle = getComputedStyle(canvas).getPropertyValue('--color-grout').trim() || '#d9d6cc'
    ctx.fillRect(0, 0, cols * cell, rows * cell)

    const draw = (c: (typeof cells)[number]) => {
      ctx.fillStyle = c.color
      ctx.beginPath()
      ctx.roundRect(c.x * cell + gap / 2, c.y * cell + gap / 2, cell - gap, cell - gap, 1.5)
      ctx.fill()
    }

    if (!animate || reduceMotion) {
      cells.forEach(draw)
      return
    }
    // Fill in tile by tile, a few rows of random tiles per frame.
    const order = [...cells].sort((a, b) => a.y + a.order * 6 - (b.y + b.order * 6))
    let i = 0
    let raf = 0
    const perFrame = Math.max(8, Math.ceil(order.length / 28))
    const step = () => {
      for (let n = 0; n < perFrame && i < order.length; n++, i++) draw(order[i])
      if (i < order.length) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [cells, data, animate, reduceMotion])

  if (!data) return <div className={`mosaic mosaic--missing ${className ?? ''}`} />
  return (
    <canvas
      ref={ref}
      className={`mosaic ${className ?? ''}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ aspectRatio: `${data.rows[0].length} / ${data.rows.length}` }}
    />
  )
}
