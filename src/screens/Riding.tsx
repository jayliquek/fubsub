import { Link, useNavigate } from 'react-router-dom'
import { GridButton } from '../components/ActionBar'
import { FactCarousel } from '../components/FactCarousel'
import { FlipText } from '../components/FlipText'
import { LineBullet } from '../components/LineBullet'
import { ModeSwitch } from '../components/ModeSwitch'
import { factsForRide, stationById, useApp } from '../lib/store'
import { bulletOf } from '../lib/transit'
import { clock, minsFrom, useRide } from '../lib/useRide'

export function Riding() {
  const { setMode, station } = useApp()
  const navigate = useNavigate()
  const { active, stops, tracking, now } = useRide()

  const modeSwitch = (
    <ModeSwitch
      value="riding"
      onChange={(m) => {
        setMode(m)
        if (m !== 'riding') navigate('/')
      }}
    />
  )

  if (!active || !tracking) {
    const facts = factsForRide(station.lines[0], [station.id])
    return (
      <main className="screen screen--riding">
        <header className="panel next-stop">
          <div className="next-stop__label">Riding</div>
          <p className="next-stop__hint">Pick where you’re going to follow your ride stop by stop.</p>
        </header>
        {modeSwitch}
        <FactCarousel facts={facts} tall />
        <footer className="action-bar">
          <Link to="/" className="ride-pill">
            <span className="ride-pill__text">
              <strong>Where to?</strong>
            </span>
          </Link>
          <GridButton />
        </footer>
      </main>
    )
  }

  const { ride } = active
  const { at, times, phase, trainIn } = tracking
  const nextIdx = Math.min(at + 1, stops.length - 1)
  const next = stationById(stops[nextIdx].stationId)!
  const last = stops.length - 1
  const dest = stationById(ride.toId)!
  const leg = ride.legs[stops[nextIdx].leg]
  const left = last - at
  const facts = factsForRide(bulletOf(leg.line), stops.slice(at).map((s) => s.stationId))

  return (
    <main className="screen screen--riding">
      <header className="panel next-stop">
        <div className="next-stop__label">{phase === 'waiting' ? `Your ${bulletOf(leg.line)} train` : phase === 'arrived' ? 'You’re here' : 'Next stop'}</div>
        <div className="next-stop__row">
          <h1 className="next-stop__name">{phase === 'waiting' ? `to ${leg.to}` : phase === 'arrived' ? dest.name : next.name}</h1>
          {phase !== 'arrived' && (
            <span className="next-stop__min">
              <FlipText value={`${phase === 'waiting' && trainIn != null ? minsFrom(now + trainIn, now) : minsFrom(times[nextIdx], now)}m`} />
            </span>
          )}
        </div>
      </header>

      {modeSwitch}

      <FactCarousel facts={facts} tall />

      <footer className="action-bar">
        <Link to="/ride" className="ride-pill">
          <LineBullet line={bulletOf(leg.line)} />
          <span className="ride-pill__text">
            <strong>
              {left} stop{left === 1 ? '' : 's'} left
            </strong>
            <span>
              {dest.name}, {clock(times[last])}
            </span>
          </span>
          <span className="ride-pill__dots" aria-hidden="true">
            {stops.length <= 14 &&
              stops.map((s, i) => <span key={`${s.stopId}-${i}`} className={`dot ${i < at ? 'is-past' : ''} ${i === at ? 'is-now' : ''}`} />)}
          </span>
        </Link>
        <GridButton />
      </footer>
    </main>
  )
}
