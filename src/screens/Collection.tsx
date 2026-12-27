import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BackButton } from '../components/ActionBar'
import { Mosaic } from '../components/Mosaic'
import type { Fact, FareCard, Tile } from '../data/types'
import { selfieTile, type Selfie } from '../lib/selfie'
import { factArt } from '../lib/factArt'

import { cards, facts, firstUsed, progress, stationById, stations, todayISO, useApp } from '../lib/store'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function CardFlip({ card, onClose }: { card: FareCard; onClose: () => void }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <div className="sheet sheet--center" role="dialog" aria-modal="true" aria-label={card.name} onClick={onClose}>
      <button
        type="button"
        className={`flip flip--big ${flipped ? 'is-flipped' : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          setFlipped((f) => !f)
        }}
      >
        <span className="flip__inner">
          <span className="flip__face flip__front">
            <Mosaic tile={card.tile} />
          </span>
          <span className="flip__face flip__back">
            <strong>
              {card.name}
              {card.year ? `, ${card.year}` : ''}
            </strong>
            <span>{card.story}</span>
          </span>
        </span>
      </button>
    </div>
  )
}

interface Day {
  selfies: Selfie[]
  facts: Fact[]
  stations: string[]
  cards: FareCard[]
}

function DaySheet({ date, day, onClose, onCard }: { date: string; day: Day; onClose: () => void; onCard: (c: FareCard) => void }) {
  const [y, m, d] = date.split('-').map(Number)
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={`${MONTHS[m - 1]} ${d}`} onClick={onClose}>
      <div className="sheet__panel sheet__panel--day" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__head">
          <h2>
            {MONTHS[m - 1]} {d}, {y}
          </h2>
        </div>
        {day.selfies.length > 0 && (
          <div className="day-selfies">
            {day.selfies.map((sf, i) => (
              <figure key={i} className="day-selfie">
                <Mosaic data={selfieTile(sf, stationById(sf.stationId)?.lines)} animate={false} label={sf.kind === 'tablet' ? 'Station name tablet' : sf.factId ? 'You with your find' : 'Your check-in selfie'} />
                <figcaption>{sf.factId ? `Find · ${stationById(sf.stationId)?.name}` : stationById(sf.stationId)?.name}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {day.cards.map((c) => (
          <button key={c.id} type="button" className="day-row" onClick={() => onCard(c)}>
            <span className="day-row__art">
              <Mosaic tile={c.tile} animate={false} />
            </span>
            <span className="day-row__text">
              <strong>Fare card: {c.name}</strong>
              <span>Earned for a station milestone</span>
            </span>
          </button>
        ))}
        {day.facts.map((f) => {
          const photo = day.selfies.some((sf) => sf.factId === f.id)
          return (
            <div key={f.id} className="day-row">
              <span className="day-row__art">
                <Mosaic data={factArt(f)} animate={false} />
              </span>
              <span className="day-row__text">
                <strong>{f.text}</strong>
                {f.whereToLook && <span>{f.whereToLook}</span>}
                {!photo && (
                  <Link className="day-row__add" to={`/check-in?fact=${encodeURIComponent(f.id)}&date=${date}`}>
                    Add a photo of your find
                  </Link>
                )}
              </span>
            </div>
          )
        })}
        {day.stations.length > 0 && (
          <p className="day-visits">
            Checked in at {day.stations.map((id) => stationById(id)?.name ?? id).join(', ')}
          </p>
        )}
      </div>
    </div>
  )
}

function monthsBetween(from: string, to: Date) {
  const [fy, fm] = from.split('-').map(Number)
  const out: { year: number; month: number }[] = []
  let y = to.getFullYear()
  let m = to.getMonth()
  // Newest first: this month at the top, scroll down to go back in time.
  while (y > fy || (y === fy && m >= fm - 1)) {
    out.push({ year: y, month: m })
    m--
    if (m < 0) [y, m] = [y - 1, 11]
  }
  return out
}

/** At this many fare cards or fewer the stack sits still; past it, it scrolls. */
const STACK_STILL = 5
const STACK_SHOWN = 6 // cards drawn at once while scrolling

/**
 * Your fare cards as a fanned stack. Once there are more than STACK_STILL,
 * scrolling or dragging on the stack (and only there) slides the cards along
 * the diagonal: older ones come forward from the back, newer ones slide out
 * the front, and it settles on a card when you let go.
 */
function FareStack({ stack, onOpen }: { stack: { card: FareCard }[]; onOpen: (c: FareCard) => void }) {
  const scrolls = stack.length > STACK_STILL
  const [pos, setPos] = useState(0) // 0 = newest card in front
  const [dragging, setDragging] = useState(false)
  const max = Math.max(0, stack.length - 1)
  const el = useRef<HTMLDivElement>(null)
  const posRef = useRef(pos)
  posRef.current = pos
  const moved = useRef(0)

  useEffect(() => {
    const node = el.current
    if (!node || !scrolls) return
    let settle = 0
    const onWheel = (e: WheelEvent) => {
      e.preventDefault() // the page doesn't scroll while you're on the stack
      setDragging(true)
      setPos((p) => Math.min(max, Math.max(0, p + e.deltaY / 90)))
      clearTimeout(settle)
      settle = window.setTimeout(() => {
        setDragging(false)
        setPos((p) => Math.round(p))
      }, 140)
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      clearTimeout(settle)
      node.removeEventListener('wheel', onWheel)
    }
  }, [scrolls, max])

  const drag = useRef<{ y: number; p: number } | null>(null)
  return (
    <div
      ref={el}
      className={`cascade ${scrolls ? 'cascade--scroll' : ''} ${dragging ? 'is-dragging' : ''}`}
      aria-label={`Your ${stack.length} fare cards`}
      onPointerDown={(e) => {
        if (!scrolls) return
        drag.current = { y: e.clientY, p: posRef.current }
        moved.current = 0
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d) return
        const dy = e.clientY - d.y
        moved.current = Math.max(moved.current, Math.abs(dy))
        if (moved.current < 6) return
        if (!dragging) {
          setDragging(true)
          ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        }
        // finger up brings older cards forward, like scrolling down
        setPos(Math.min(max, Math.max(0, d.p - dy / 70)))
      }}
      onPointerUp={() => {
        if (!drag.current) return
        drag.current = null
        setDragging(false)
        setPos((p) => Math.round(p))
      }}
      onPointerCancel={() => {
        drag.current = null
        setDragging(false)
        setPos((p) => Math.round(p))
      }}
    >
      {stack.map((e, i) => {
        const depth = stack.length - 1 - i - (scrolls ? pos : 0)
        if (scrolls && (depth < -1.5 || depth > STACK_SHOWN)) return null
        // fade in at the back, fade out as a card slides past the front
        const fade = scrolls ? Math.max(0, Math.min(1, depth + 1, STACK_SHOWN - depth)) : 1
        return (
          <button
            key={e.card.id}
            type="button"
            className="cascade__card"
            style={{ ['--depth' as string]: depth, zIndex: i, opacity: fade }}
            onClick={() => moved.current < 6 && onOpen(e.card)}
            aria-label={e.card.name}
            tabIndex={scrolls && Math.round(depth) !== 0 ? -1 : 0}
          >
            <Mosaic tile={e.card.tile} animate={false} />
          </button>
        )
      })}
      {scrolls && (
        <div className="cascade__name" aria-live="polite">
          {stack[Math.round(max - pos)]?.card.name}
          <span>
            {Math.round(max - pos) + 1} of {stack.length}
          </span>
        </div>
      )}
      {stack.length === 0 && (
        <div className="cascade__empty">
          <strong>No fare cards yet</strong>
          <span>Check in at a station to earn your first.</span>
        </div>
      )}
    </div>
  )
}

export function Collection() {
  const { finds, selfies } = useApp()
  const [open, setOpen] = useState<FareCard | null>(null)
  const [dayOpen, setDayOpen] = useState<string | null>(null)
  const today = new Date()
  const todayKey = todayISO(today)

  const { earned, stations: visited, next, toNext } = useMemo(() => progress(finds), [finds])
  const stack = earned // newest last, drawn in front

  // Everything found or done, by day.
  const days = useMemo(() => {
    const map = new Map<string, Day>()
    const get = (k: string) => map.get(k) ?? (map.set(k, { selfies: [], facts: [], stations: [], cards: [] }), map.get(k)!)
    for (const f of finds) {
      if (f.kind === 'fact') {
        const fact = facts.find((x) => x.id === f.id)
        if (fact) get(f.date).facts.push(fact)
      } else if (f.kind === 'stop') {
        const st = stations.find((s) => s.stopIds.includes(f.id))?.id ?? f.id
        if (!get(f.date).stations.includes(st)) get(f.date).stations.push(st)
      }
    }
    for (const e of earned) get(e.date).cards.push(e.card)
    for (const sf of selfies) get(sf.date).selfies.push(sf)
    return map
  }, [finds, earned, selfies])

  const earliest = [firstUsed, ...finds.map((f) => f.date)].sort()[0]
  // Oldest on the left, this month on the right; swipe sideways between them.
  const months = useMemo(() => monthsBetween(earliest, today).reverse(), [earliest, todayKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // The big title follows the month you've scrolled to.
  const [inView, setInView] = useState(months.length - 1)
  const monthRefs = useRef<(HTMLElement | null)[]>([])
  const rail = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // open on this month
    const el = rail.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [months.length])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setInView(Number((e.target as HTMLElement).dataset.index))
      },
      { root: rail.current, threshold: 0.6 },
    )
    monthRefs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [months.length])
  const shown = months[Math.min(inView, months.length - 1)]

  return (
    <main className="screen screen--collection">
      <div className="collection-top">
        <div className="collection-top__close">
          <BackButton icon="close" label="Close" />
        </div>
        <FareStack stack={stack} onOpen={setOpen} />
        <div className="collection-top__title">
          <div className="collection-top__year">{shown.year}</div>
          <h1 className="collection-top__month">{MONTHS[shown.month]}</h1>
          <div className="collection-top__count">
            {earned.length} of {cards.length} cards · {visited.size} station{visited.size === 1 ? '' : 's'}
          </div>
          {next != null && (
            <div className="collection-top__next">
              {toNext} more station{toNext === 1 ? '' : 's'} to your next card
            </div>
          )}
        </div>
      </div>

      <div ref={rail} className="calendar-rail" aria-label="Months, swipe sideways">
      {months.map(({ year, month }, mi) => {
        const firstDow = new Date(year, month, 1).getDay()
        const count = new Date(year, month + 1, 0).getDate()
        const cells: (number | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)]
        while (cells.length % 7) cells.push(null)
        return (
          <section
            key={`${year}-${month}`}
            ref={(el) => {
              monthRefs.current[mi] = el
            }}
            data-index={mi}
            className="calendar-month"
            aria-label={`${MONTHS[month]} ${year}`}
          >
            <div className="calendar">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} className="calendar__dow" aria-hidden="true">
                  {d}
                </div>
              ))}
              {cells.map((d, i) => {
                if (d === null) return <div key={i} className="calendar__cell is-empty" />
                const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                const day = days.get(key)
                const future = key > todayKey
                // Your selfie leads the day; then cards, then facts you found.
                // Only your own pictures fill a day: your photos first, then
                // name tablets. Stock art for cards and facts never does.
                const found: Tile[] = day
                  ? day.selfies.slice().reverse().sort((a, b) => (a.kind === 'tablet' ? 1 : 0) - (b.kind === 'tablet' ? 1 : 0)).map((sf) => selfieTile(sf, stationById(sf.stationId)?.lines))
                  : []
                const items = day ? day.selfies.length + day.cards.length + day.facts.length : 0
                if (day && found.length) {
                  return (
                    <button key={i} type="button" className="calendar__cell has-card" onClick={() => setDayOpen(key)} aria-label={`${MONTHS[month]} ${d}: ${items} found`}>
                      <Mosaic data={found[0]} animate={false} />
                      {items > 1 && <span className="calendar__badge">{items}</span>}
                    </button>
                  )
                }
                if (day && items) {
                  return (
                    <button key={i} type="button" className="calendar__cell has-visit" onClick={() => setDayOpen(key)} aria-label={`${MONTHS[month]} ${d}: ${items} found, no photo yet`}>
                      {d}
                      {items > 1 && <span className="calendar__badge">{items}</span>}
                    </button>
                  )
                }
                if (day?.stations.length) {
                  return (
                    <button key={i} type="button" className="calendar__cell has-visit" onClick={() => setDayOpen(key)} aria-label={`${MONTHS[month]} ${d}: checked in`}>
                      {d}
                    </button>
                  )
                }
                return (
                  <div key={i} className={`calendar__cell ${future ? 'is-future' : ''} ${key === todayKey ? 'is-today' : ''}`}>
                    {d}
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
      </div>

      {dayOpen && days.get(dayOpen) && (
        <DaySheet
          date={dayOpen}
          day={days.get(dayOpen)!}
          onClose={() => setDayOpen(null)}
          onCard={(c) => {
            setDayOpen(null)
            setOpen(c)
          }}
        />
      )}
      {open && <CardFlip card={open} onClose={() => setOpen(null)} />}
    </main>
  )
}
