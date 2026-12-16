import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BackButton, GoButton } from '../components/ActionBar'
import { LineBullet } from '../components/LineBullet'
import { Mosaic } from '../components/Mosaic'
import type { FareCard } from '../data/types'
import { cardsAt, stationById, useApp } from '../lib/store'

const COLS = 16

function pad(s: string) {
  return s.toUpperCase().slice(0, COLS).padEnd(COLS, ' ')
}

function stamp(d: Date) {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const yy = String(d.getFullYear()).slice(2)
  let h = d.getHours()
  const ap = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `${mm}/${dd}/${yy} ${String(h).padStart(2, '0')}:${mi}${ap}`
}

/** A dot-matrix station sign: lit characters on a grid of dark cells. */
function LedSign({ lines }: { lines: string[] }) {
  return (
    <div className="led" role="status" aria-label={lines.filter(Boolean).join('. ')}>
      <div className="led__screen">
        {lines.map((l, r) => (
          <div key={r} className="led__row" aria-hidden="true">
            {[...pad(l)].map((ch, c) => (
              <span key={c} className={`led__cell ${ch === ' ' ? '' : 'is-lit'}`}>
                {ch}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function CheckIn() {
  const { active, station: here, addFind, hasFound } = useApp()
  const station = (active && stationById(active.ride.toId)) || here
  const stopId = station.stopIds[0]
  const [now, setNow] = useState(() => new Date())
  const [collected, setCollected] = useState(false)
  const [card, setCard] = useState<FareCard | null>(null)
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(t)
  }, [])

  const collect = () => {
    addFind({ id: stopId, kind: 'stop' })
    // One fare card per visit, only at stations tied to one, and only one you
    // don't have yet.
    const earned = cardsAt(station).find((c) => !hasFound(c.id))
    if (earned) {
      addFind({ id: earned.id, kind: 'card' })
      setCard(earned)
    }
    setCollected(true)
  }

  return (
    <main className="screen screen--checkin">
      <header className="top-bar">
        <BackButton to="/ride" />
        <h1 className="top-bar__title">Check in</h1>
      </header>

      <LedSign lines={[stamp(now), '', station.name, collected ? 'THANK YOU' : 'PLEASE CHECK IN']} />

      <section className="panel station-card">
        <div className="station-card__head">
          <h2 className="station-card__name">{station.name}</h2>
          <LineBullet line={station.lines[0]} />
        </div>

        {collected && card ? (
          <button type="button" className={`flip ${flipped ? 'is-flipped' : ''}`} onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Show card front' : 'Flip card for its story'}>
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
        ) : (
          <button type="button" className="station-card__wall" onClick={collect} aria-label={`Collect ${station.name}`}>
            <Mosaic tile="bare-wall" />
          </button>
        )}

        <div className="station-card__body">
          {collected ? (
            card ? (
              <>
                <p className="station-card__title">You found a fare card.</p>
                <p className="station-card__hint">
                  Tap it to flip it for the story. It’s in your <Link to="/collection">collection</Link>.
                </p>
              </>
            ) : (
              <>
                <p className="station-card__title">Found it.</p>
                <p className="station-card__hint">{station.name} is in your collection.</p>
              </>
            )
          ) : (
            <>
              <p className="station-card__title">This wall is bare.</p>
              <p className="station-card__hint">Tap it, or the button, to collect this stop.</p>
            </>
          )}
        </div>
      </section>

      <footer className="action-bar">
        {collected ? <GoButton to="/collection">See your collection</GoButton> : <GoButton onClick={collect}>I’m here</GoButton>}
      </footer>
    </main>
  )
}
