import { Link } from 'react-router-dom'
import { stationById, useApp } from '../lib/store'
import { Icon } from './Icon'
import { LineBullet } from './LineBullet'

function SearchGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
    </svg>
  )
}

/**
 * The one input at the bottom of the screen. At a station it shows where you
 * are; on a ride it shows where you're going. Tapping it searches stations.
 */
export function StationInput({ variant, onSearch }: { variant: 'station' | 'ride'; onSearch: () => void }) {
  const { station, ride } = useApp()

  if (variant === 'ride') {
    const dest = stationById(ride.toId)!
    const left = ride.stops.length - 1 - ride.currentIndex
    const destTime = ride.stops[ride.stops.length - 1].time
    return (
      <div className="station-input station-input--ride">
        <Link to="/ride" className="station-input__body" aria-label={`Ride to ${dest.name}. See all stops`}>
          <span className="station-input__row">
            <LineBullet line={ride.line} size="sm" />
            <strong>To {dest.name}</strong>
          </span>
          <span className="station-input__sub">
            {left} {left === 1 ? 'stop' : 'stops'} left{destTime ? ` · ${destTime}` : ''}
          </span>
        </Link>
        <button type="button" className="station-input__search" onClick={onSearch} aria-label="Change destination">
          <SearchGlyph />
        </button>
      </div>
    )
  }

  return (
    <button type="button" className="station-input" onClick={onSearch} aria-label={`You're at ${station.name}. Search stations`}>
      <Icon name="find-station" size={22} />
      <span className="station-input__body">
        <strong>{station.name}</strong>
        <span className="station-input__bullets">
          {station.lines.map((l) => (
            <LineBullet key={l} line={l} size="xs" />
          ))}
        </span>
      </span>
      <span className="station-input__search" aria-hidden="true">
        <SearchGlyph />
      </span>
    </button>
  )
}
