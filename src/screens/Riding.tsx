import { Link, useNavigate } from 'react-router-dom'
import { GridButton } from '../components/ActionBar'
import { FactCarousel } from '../components/FactCarousel'
import { LineBullet } from '../components/LineBullet'
import { ModeSwitch } from '../components/ModeSwitch'
import { factsForRide, stationById, useApp } from '../lib/store'

export function Riding() {
  const { ride, setMode } = useApp()
  const navigate = useNavigate()
  const next = ride.stops[ride.currentIndex + 1] ?? ride.stops[ride.stops.length - 1]
  const nextStation = stationById(next.stationId)!
  const dest = ride.stops[ride.stops.length - 1]
  const destStation = stationById(dest.stationId)!
  const left = ride.stops.length - 1 - ride.currentIndex
  const facts = factsForRide(ride.line, ride.stops.slice(ride.currentIndex).map((s) => s.stationId))

  return (
    <main className="screen screen--riding">
      <header className="panel next-stop">
        <div className="next-stop__label">Next stop</div>
        <div className="next-stop__row">
          <h1 className="next-stop__name">{nextStation.name}</h1>
          <span className="next-stop__min">1 min</span>
        </div>
      </header>

      <ModeSwitch
        value="riding"
        onChange={(m) => {
          setMode(m)
          if (m !== 'riding') navigate('/')
        }}
      />

      <FactCarousel facts={facts} tall />

      <footer className="action-bar">
        <Link to="/ride" className="ride-pill">
          <LineBullet line={ride.line} />
          <span className="ride-pill__text">
            <strong>{left} stops left</strong>
            <span>
              {destStation.name}, {dest.time}
            </span>
          </span>
          <span className="ride-pill__dots" aria-hidden="true">
            {ride.stops.map((s, i) => (
              <span key={s.stationId} className={`dot ${i < ride.currentIndex ? 'is-past' : ''} ${i === ride.currentIndex ? 'is-now' : ''}`} />
            ))}
          </span>
        </Link>
        <GridButton />
      </footer>
    </main>
  )
}
