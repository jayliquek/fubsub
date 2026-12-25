import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../lib/store'
import { SwipeBar } from './SwipeBar'

/** Floating glass tab: slide to check in, like unlocking an old iPhone, or open your collection. */
export function CheckInTab() {
  const { station } = useApp()
  const navigate = useNavigate()
  // The slide is the check-in, so the next screen opens on the camera
  // instead of asking for a second one.
  const go = () => navigate('/check-in', { state: { slid: true } })
  return (
    <div className="dest-tab">
      <div className="dest-tab__row">
        <SwipeBar className="glass" label="Check in" ariaLabel={`Check in at ${station.name}`} tapToFinish={false} onComplete={go} />
        <Link to="/collection" className="round-button glass" aria-label="Your collection">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" fill="currentColor" />
          </svg>
        </Link>
      </div>
    </div>
  )
}
