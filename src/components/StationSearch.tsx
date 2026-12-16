import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Station } from '../data/types'
import { directLine, nearestStation, stations, useApp } from '../lib/store'
import { Icon } from './Icon'
import { LineBullet } from './LineBullet'

/**
 * Search every MTA station. One list does both jobs: tap a station to ride
 * there (when a direct train goes), or "I'm here" to fix where you are.
 */
export function StationSearch({ onClose }: { onClose: () => void }) {
  const { station, setStationId, setDestination } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [locating, setLocating] = useState<'idle' | 'busy' | 'failed'>('idle')
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => input.current?.focus(), [])

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) {
      // Nothing typed: where you are, then stations a direct train reaches.
      const direct = stations.filter((s) => s.id !== station.id && directLine(station, s))
      return [station, ...direct]
    }
    return stations.filter((s) => {
      const hay = `${s.name} ${s.lines.join(' ')}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    })
  }, [query, station])

  const imHere = (s: Station) => {
    setStationId(s.id)
    onClose()
  }
  const goTo = (s: Station) => {
    if (setDestination(s.id)) {
      onClose()
      navigate('/ride')
    }
  }
  const locate = () => {
    if (!navigator.geolocation) return setLocating('failed')
    setLocating('busy')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const s = nearestStation(pos.coords.latitude, pos.coords.longitude)
        if (s) imHere(s)
        else setLocating('failed')
      },
      () => setLocating('failed'),
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="Search stations" onClick={onClose}>
      <div className="sheet__panel sheet__panel--search" onClick={(e) => e.stopPropagation()}>
        <div className="search-field">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="3" />
            <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
          </svg>
          <input
            ref={input}
            type="search"
            placeholder={`Search ${stations.length} stations`}
            aria-label="Search stations"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="search-field__cancel" onClick={onClose}>
            Cancel
          </button>
        </div>

        <button type="button" className="locate-row" onClick={locate} disabled={locating === 'busy'}>
          <Icon name="find-station" size={22} />
          <span>
            <strong>Use my location</strong>
            <span className="row-sub">
              {locating === 'busy' ? 'Finding the nearest station…' : locating === 'failed' ? 'Couldn’t get your location. Pick from the list.' : 'Finds the nearest station. Stays on your phone.'}
            </span>
          </span>
        </button>

        <div className="search-label">{query ? `${results.length} stations` : 'Where are you, or where to?'}</div>
        <ul className="sheet__list">
          {results.length === 0 && <li className="sheet__empty">No station matches “{query}”.</li>}
          {results.slice(0, 120).map((s) => {
            const here = s.id === station.id
            const line = here ? undefined : directLine(station, s)
            return (
              <li key={s.id} className="result">
                <button type="button" className="result__main" onClick={() => (here ? onClose() : line ? goTo(s) : imHere(s))}>
                  <span className="result__text">
                    <strong>{s.name}</strong>
                    <span className="row-sub">{here ? 'You’re here' : line ? `Ride the ${line === 'GS' ? 'S' : line}` : 'No direct train. Tap if you’re here'}</span>
                  </span>
                  <span className="bullets bullets--sm">
                    {s.lines.map((l) => (
                      <LineBullet key={l} line={l} size="sm" />
                    ))}
                  </span>
                </button>
                {!here && line && (
                  <button type="button" className="result__here" onClick={() => imHere(s)}>
                    I’m here
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
