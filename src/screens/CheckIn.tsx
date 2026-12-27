import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { BackButton, GoButton } from '../components/ActionBar'
import { LineBullet } from '../components/LineBullet'
import { Mosaic } from '../components/Mosaic'
import { SelfieCamera } from '../components/SelfieCamera'
import { nextHue } from '../lib/selfie'
import { SwipeBar } from '../components/SwipeBar'
import { nameTablet } from '../lib/tablet'
import type { FareCard, Tile } from '../data/types'
import { facts, progress, todayISO, useApp } from '../lib/store'
import { factArt } from '../lib/factArt'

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
function LedSign({ lines, flash }: { lines: string[]; flash?: string }) {
  return (
    <div className="led" role="status" aria-label={lines.filter(Boolean).join('. ')}>
      {/* A new flash key remounts the screen, so the lit text blinks like a
          real platform sign when its message changes. */}
      <div key={flash} className={`led__screen ${flash ? 'is-flash' : ''}`}>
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
  const { station, addFind, finds, addSelfie, hasFound, selfies } = useApp()
  // Every photo is drawn in a line color of this station, taking turns where several stop.
  const [hue] = useState(() => nextHue(station.lines, selfies, station.id))
  const stopId = station.stopIds[0]
  // Found it on a fact card lands here with ?fact=: the same photo moment,
  // now of you with the thing you found.
  const [params] = useSearchParams()
  const fact = facts.find((f) => f.id === params.get('fact')) ?? null
  // Slid the bar on Home already: go straight to the camera.
  const slid = !!(useLocation().state as { slid?: boolean } | null)?.slid
  const [now, setNow] = useState(() => new Date())
  const [step, setStep] = useState<'ready' | 'camera' | 'done'>(slid ? 'camera' : 'ready')
  const [selfie, setSelfie] = useState<Tile | null>(null)
  const [card, setCard] = useState<FareCard | null>(null)
  const [showCard, setShowCard] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [visited, setVisited] = useState<ReturnType<typeof progress> | null>(null)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(t)
  }, [])

  const before = progress(finds)
  const today = todayISO()
  // Adding a photo to an earlier find from the calendar keeps it on that day.
  const date = (fact && params.get('date')) || today
  const inToday = finds.some((f) => f.kind === 'stop' && f.date === today && station.stopIds.includes(f.id))
  const [newVisit, setNewVisit] = useState(false)
  const checkIn = (tile: Tile | null) => {
    if (step === 'done') return
    // A find checks you in too, unless you already have today here.
    const visit = !fact || (!inToday && date === today)
    // Fare cards are milestones: this visit earns one if it's the Nth new
    // station you've been to.
    const after = visit ? progress([...finds, { id: stopId, kind: 'stop', date: today }]) : before
    if (visit) addFind({ id: stopId, kind: 'stop' })
    if (fact && !hasFound(fact.id)) addFind({ id: fact.id, kind: 'fact' })
    if (fact) {
      // Skipping the photo on a find leaves the day for your own photo later.
      if (tile) addSelfie({ kind: 'selfie', factId: fact.id, date, stationId: station.id, rows: tile.rows, hue })
      setSelfie(tile)
    } else {
      // No photo: the station's name tablet stands in, so the day still gets a mosaic.
      const art = tile ?? nameTablet(station.name, station.lines)
      addSelfie({ kind: tile ? 'selfie' : 'tablet', date, stationId: station.id, rows: art.rows, ...(tile ? { hue } : {}) })
      setSelfie(art)
    }
    if (after.earned.length > before.earned.length) setCard(after.earned[after.earned.length - 1].card)
    setNewVisit(visit)
    setVisited(after)
    setStep('done')
  }

  const count = visited?.stations.size ?? 0

  return (
    <main className="screen screen--checkin">
      <header className="top-bar">
        <BackButton />
        <h1 className="top-bar__title">{fact ? 'Found it' : 'Check in'}</h1>
      </header>

      <LedSign
        lines={[stamp(now), '', station.name, step === 'done' ? (fact ? 'NICE FIND' : 'THANK YOU') : fact ? 'SNAP YOUR FIND' : 'PLEASE CHECK IN']}
        flash={step === 'done' ? 'checked-in' : undefined}
      />

      <section className="panel station-card">
        <div className="station-card__head">
          <h2 className="station-card__name">{station.name}</h2>
          <LineBullet line={station.lines[0]} />
        </div>

        {step === 'camera' ? (
          <SelfieCamera hue={hue} onCapture={(t) => checkIn(t)} onCancel={() => setStep('ready')} />
        ) : step === 'done' && selfie ? (
          <div className="station-card__wall">
            <Mosaic data={selfie} label={fact ? 'Your find, in tiles' : `Your check-in at ${station.name}, in tiles`} />
          </div>
        ) : (
          <button type="button" className="station-card__wall" onClick={() => (step === 'ready' ? setStep('camera') : undefined)} aria-label={fact ? 'Open the camera to snap your find' : 'Open the camera to check in'}>
            {fact ? <Mosaic data={factArt(fact)} animate={false} /> : <Mosaic tile="bare-wall" animate={false} />}
          </button>
        )}

        {step !== 'camera' && (
          <div className="station-card__body">
            {step === 'done' ? (
              <>
                <p className="station-card__title">
                  {fact ? (newVisit ? `Found, and checked in. ${count} station${count === 1 ? '' : 's'} so far.` : 'Found. Nice eye.') : `Checked in. ${count} station${count === 1 ? '' : 's'} so far.`}
                </p>
                <p className="station-card__hint">
                  {fact && !selfie ? 'Add a photo anytime from that day in your calendar.' : date === today ? 'It’s on today in your calendar.' : 'It’s on that day in your calendar.'}{' '}
                  {card ? 'You earned a fare card.' : visited?.next ? `${visited.toNext} more station${visited.toNext === 1 ? '' : 's'} for your next fare card.` : ''}
                </p>
                {card && (
                  <button type="button" className="found-button checkin__card-button" onClick={() => setShowCard(true)}>
                    See your fare card
                  </button>
                )}
              </>
            ) : (
              <>
                {fact ? (
                  <>
                    <p className="station-card__title">Snap yourself with what you found.</p>
                    <p className="station-card__hint checkin__fact">{fact.text}</p>
                  </>
                ) : (
                  <p className="station-card__title">Leave your mark on this wall.</p>
                )}
                <button type="button" className="text-link checkin__skip" onClick={() => checkIn(null)}>
                  {fact ? 'Save it without a photo' : 'Check in without a photo'}
                </button>
              </>
            )}
          </div>
        )}
      </section>

      {step !== 'camera' && (
        <footer className="action-bar">
          {step === 'done' ? <GoButton to="/collection">See your collection</GoButton> : <SwipeBar label={fact ? 'Swipe to snap your find' : 'Swipe to check in'} onComplete={() => setStep('camera')} />}
        </footer>
      )}

      {showCard && card && (
        <div className="sheet sheet--center" role="dialog" aria-modal="true" aria-label={card.name} onClick={() => setShowCard(false)}>
          <button
            type="button"
            className={`flip flip--big ${flipped ? 'is-flipped' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              setFlipped((f) => !f)
            }}
            aria-label={flipped ? 'Show card front' : 'Flip card for its story'}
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
      )}
    </main>
  )
}
