import { Link } from 'react-router-dom'
import { useApp } from '../lib/store'

/** Floating glass tab: check in at the station you're at, or open your collection. */
export function CheckInTab() {
  const { station } = useApp()
  return (
    <div className="dest-tab">
      <div className="dest-tab__row">
        <Link to="/check-in" className="dest-pill glass">
          <span className="dest-pill__icon">
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path d="M3 12h15M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" />
            </svg>
          </span>
          <span className="dest-pill__label">
            <span className="is-wide">Check in at {station.name}</span>
            <span className="is-narrow">Check in here</span>
          </span>
        </Link>
        <Link to="/collection" className="round-button glass" aria-label="Your collection">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" fill="currentColor" />
          </svg>
        </Link>
      </div>
    </div>
  )
}
