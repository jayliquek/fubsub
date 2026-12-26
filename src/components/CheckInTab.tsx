import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/store'
import { SwipeBar } from './SwipeBar'

/** The one bar: the station you're at, slide to check in there, or search for another. */
export function CheckInTab({ onSearch }: { onSearch: () => void }) {
  const { station } = useApp()
  const navigate = useNavigate()
  // The slide is the check-in, so the next screen opens on the camera
  // instead of asking for a second one.
  const go = () => navigate('/check-in', { state: { slid: true } })
  return (
    <div className="dest-tab">
      <div className="dest-tab__row">
        <SwipeBar
          className="glass swipe-bar--station"
          label={
            <>
              <span className="swipe-bar__kicker">Check in at</span>
              <span className="swipe-bar__station">{station.name}</span>
            </>
          }
          ariaLabel={`Check in at ${station.name}`}
          tapToFinish={false}
          onComplete={go}
        />
        <button type="button" className="round-button glass" aria-label="Search for another station" onClick={onSearch}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13zM15.5 15.5 21 21" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
          </svg>
        </button>
      </div>
    </div>
  )
}
