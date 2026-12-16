import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Station } from '../data/types'
import { stations, useApp } from '../lib/store'
import { distance, planRide } from '../lib/transit'
import { LineBullet } from './LineBullet'

function SearchGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
    </svg>
  )
}
function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path d="M3 12h15M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" />
    </svg>
  )
}

/**
 * Floating "Where to?" tab, like an iOS tab bar search: it floats over the
 * page in glass, and tapping it turns it into a search field with results
 * opening above it. Picking a station plans the ride and opens it.
 */
export function DestinationTab() {
  const { station, setDestination } = useApp()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [noRoute, setNoRoute] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  const close = () => {
    setOpen(false)
    setQuery('')
    setNoRoute(null)
  }

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const results = useMemo(() => {
    if (words.length) {
      return stations
        .filter((s) => s.id !== station.id && words.every((w) => `${s.name} ${s.lines.join(' ')}`.toLowerCase().includes(w)))
        .slice(0, 40)
    }
    // Nothing typed yet: nearby stations a train from here goes to.
    const here = station.lat != null && station.lon != null ? { lat: station.lat, lon: station.lon } : null
    const d = (s: Station) => (here && s.lat != null && s.lon != null ? distance(here, { lat: s.lat, lon: s.lon }) : Infinity)
    return stations
      .filter((s) => s.id !== station.id && s.lines.some((l) => station.lines.includes(l)))
      .sort((a, b) => d(a) - d(b))
      .slice(0, 8)
  }, [words.join(' '), station]) // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (s: Station) => {
    if (setDestination(s.id)) {
      close()
      navigate('/ride')
    } else setNoRoute(s.name)
  }

  return (
    <>
      {open && <div className="dest-scrim" onClick={close} aria-hidden="true" />}
      <div className={`dest-tab ${open ? 'is-open' : ''}`}>
        {open && (
          <div className="dest-results glass" role="listbox" aria-label="Destinations">
            <p className="dest-results__label">{words.length ? `From ${station.name}` : `Near ${station.name} on your lines`}</p>
            {noRoute && <p className="dest-results__note">No train gets to {noRoute} from here with one change or fewer yet.</p>}
            {results.length === 0 && <p className="dest-results__note">No station matches “{query}”.</p>}
            <ul>
              {results.map((s, i) => {
                const route = i < 10 ? planRide(station, s) : null
                return (
                  <li key={s.id}>
                    <button type="button" className="dest-row" onClick={() => pick(s)} role="option" aria-selected="false">
                      <span className="dest-row__text">
                        <strong>{s.name}</strong>
                        {route && (
                          <span>
                            {route.legs.map((l) => l.line).join(' then ')} · about {route.minutes} min
                          </span>
                        )}
                      </span>
                      <span className="bullets bullets--sm">
                        {s.lines.map((l) => (
                          <LineBullet key={l} line={l} size="sm" />
                        ))}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
        <div className="dest-tab__row">
          {open ? (
            <form
              className="dest-pill glass is-search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                if (results[0]) pick(results[0])
              }}
            >
              <span className="dest-pill__icon">
                <SearchGlyph />
              </span>
              <input
                ref={input}
                className="dest-pill__input"
                type="search"
                enterKeyHint="go"
                placeholder="Where to?"
                aria-label="Search destination"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setNoRoute(null)
                }}
              />
            </form>
          ) : (
            <button type="button" className="dest-pill glass" onClick={() => setOpen(true)}>
              <span className="dest-pill__icon">
                <Arrow />
              </span>
              <span className="dest-pill__label">Where to?</span>
            </button>
          )}
          {open ? (
            <button type="button" className="dest-cancel glass" onClick={close}>
              Cancel
            </button>
          ) : (
            <Link to="/collection" className="round-button glass" aria-label="Your collection">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" fill="currentColor" />
              </svg>
            </Link>
          )}
        </div>
      </div>
    </>
  )
}
