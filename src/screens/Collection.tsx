import { useMemo, useState } from 'react'
import { BackButton } from '../components/ActionBar'
import { Mosaic } from '../components/Mosaic'
import type { FareCard } from '../data/types'
import { cards, todayISO, useApp } from '../lib/store'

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

export function Collection() {
  const { finds } = useApp()
  const [open, setOpen] = useState<FareCard | null>(null)
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  const todayKey = todayISO(today)

  const cardFinds = useMemo(
    () => finds.filter((f) => f.kind === 'card').sort((a, b) => a.date.localeCompare(b.date)),
    [finds],
  )
  const found = new Set(cardFinds.map((f) => f.id)).size
  const stack = cardFinds.slice(-8) // newest last, drawn in front

  const byDay = new Map<number, FareCard[]>()
  for (const f of cardFinds) {
    const [y, m, d] = f.date.split('-').map(Number)
    if (y !== year || m !== month + 1) continue
    const c = cards.find((c) => c.id === f.id)
    if (c) byDay.set(d, [...(byDay.get(d) ?? []), c])
  }

  const firstDow = new Date(year, month, 1).getDay()
  const days = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)

  return (
    <main className="screen screen--collection">
      <div className="collection-top">
        <div className="collection-top__close">
          <BackButton icon="close" label="Close" />
        </div>
        <div className="cascade" aria-label={`Your ${stack.length} newest cards`}>
          {stack.map((f, i) => {
            const c = cards.find((c) => c.id === f.id)!
            const depth = stack.length - 1 - i
            return (
              <button
                key={`${f.id}-${f.date}`}
                type="button"
                className="cascade__card"
                style={{ ['--depth' as string]: depth, zIndex: i }}
                onClick={() => setOpen(c)}
                aria-label={c.name}
              >
                <Mosaic tile={c.tile} animate={false} />
              </button>
            )
          })}
        </div>
        <div className="collection-top__title">
          <div className="collection-top__year">{year}</div>
          <h1 className="collection-top__month">{MONTHS[month]}</h1>
          <div className="collection-top__count">
            {found} of {cards.length} found
          </div>
        </div>
      </div>

      <section className="calendar" aria-label={`${MONTHS[month]} ${year}`}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} className="calendar__dow" aria-hidden="true">
            {d}
          </div>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <div key={i} className="calendar__cell is-empty" />
          const list = byDay.get(d)
          const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
          const future = key > todayKey
          if (list?.length) {
            return (
              <button key={i} type="button" className="calendar__cell has-card" onClick={() => setOpen(list[list.length - 1])} aria-label={`${MONTHS[month]} ${d}: ${list.map((c) => c.name).join(', ')}`}>
                <Mosaic tile={list[list.length - 1].tile} animate={false} />
                {list.length > 1 && <span className="calendar__badge">{list.length}</span>}
              </button>
            )
          }
          return (
            <div key={i} className={`calendar__cell ${future ? 'is-future' : ''}`}>
              {d}
            </div>
          )
        })}
      </section>

      {open && <CardFlip card={open} onClose={() => setOpen(null)} />}
    </main>
  )
}
