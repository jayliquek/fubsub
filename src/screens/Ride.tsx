import { useNavigate } from 'react-router-dom'
import { BackButton, GoButton } from '../components/ActionBar'
import { LineBullet } from '../components/LineBullet'
import { Mosaic } from '../components/Mosaic'
import { RideMap } from '../components/RideMap'
import { stationById, useApp } from '../lib/store'
import { bulletOf } from '../lib/transit'
import { clock, minsFrom, useRide } from '../lib/useRide'

/** Mosaic art we have so far; every other stop shows bare wall. */
const TILE: Record<string, string> = { '602': 'stop-14', '118': 'stop-3', '119': 'stop-1', '120': 'stop-bedford' }

export function Ride() {
  const { endRide, updateProgress } = useApp()
  const navigate = useNavigate()
  const { active, stops, tracking, now } = useRide()

  if (!active || !tracking) {
    return (
      <main className="screen screen--ride">
        <header className="top-bar">
          <BackButton />
          <h1 className="top-bar__title">No ride yet</h1>
        </header>
        <p className="panel ride-note">Tap “Where to?” on the home screen and pick a station.</p>
      </main>
    )
  }

  const { ride } = active
  const dest = stationById(ride.toId)!
  const last = stops.length - 1
  const { at, times, phase, trainIn, source } = tracking
  const firstLeg = ride.legs[0]

  const status =
    phase === 'waiting' && trainIn != null
      ? `Your ${bulletOf(firstLeg.line)} train to ${firstLeg.to} is ${trainIn < 45 ? 'here' : `${minsFrom(now + trainIn, now)} min away`}`
      : phase === 'arrived'
        ? `You’re at ${dest.name}`
        : `Next: ${stationById(stops[at + 1]?.stationId)?.name} in ${minsFrom(times[at + 1], now)} min`
  const sourceNote = source === 'live' ? 'Live from the MTA' : source === 'location' ? 'From your location' : 'From the timetable (no live data right now)'

  return (
    <main className="screen screen--ride">
      <header className="top-bar">
        <BackButton />
        <span className="bullets">
          {ride.legs.map((l, i) => (
            <LineBullet key={i} line={bulletOf(l.line)} />
          ))}
        </span>
        <h1 className="top-bar__title">to {dest.name}</h1>
      </header>

      <section className="panel ride-map">
        <RideMap ride={ride} at={at} />
        <div className="ride-map__status">
          <strong>{status}</strong>
          <span>
            {sourceNote} · arrive {clock(times[last])}
          </span>
        </div>
      </section>

      <section className="panel stops" aria-label="Stops on this ride">
        <ol className="stops__list">
          {stops.map((s, i) => {
            const st = stationById(s.stationId)
            const isDest = i === last
            const nextLeg = s.change ? ride.legs[s.leg + 1] : null
            const sub = isDest
              ? `Get off here · ${clock(times[i])}`
              : nextLeg
                ? `Change to the ${bulletOf(nextLeg.line)} · ${clock(times[i])}`
                : i === at
                  ? `You’re here · ${clock(times[i])}`
                  : clock(times[i])
            return (
              <li key={`${s.stopId}-${i}`} className={`stop ${isDest ? 'is-dest' : ''} ${i < at ? 'is-passed' : ''} ${i === at ? 'is-current' : ''}`}>
                <button
                  type="button"
                  className="stop__button"
                  onClick={() => updateProgress({ fix: { index: i, at: now } })}
                  aria-label={`${st?.name}. Tap if you are here.`}
                >
                  <span className="stop__thumb">
                    <Mosaic tile={TILE[s.stationId] ?? 'bare-wall'} animate={false} />
                  </span>
                  <span className="stop__text">
                    <span className="stop__name">{st?.name}</span>
                    <span className="stop__time">{sub}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <button
          type="button"
          className="text-link stops__end"
          onClick={() => {
            endRide()
            navigate('/')
          }}
        >
          End ride
        </button>
      </section>

      <footer className="action-bar">
        <GoButton to="/check-in">Check in at {dest.name}</GoButton>
      </footer>
    </main>
  )
}
