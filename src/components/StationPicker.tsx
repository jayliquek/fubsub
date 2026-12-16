import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp, stations, nearestStation } from '../lib/store'
import { distance, planRide } from '../lib/transit'
import { Icon } from './Icon'
import { LineBullet } from './LineBullet'

/**
 * Pick where you are ("here") or where you're going ("to"). Searches all
 * MTA stations. With location on, the closest stations come first.
 */
export function StationPicker({ purpose, onClose }: { purpose: 'here' | 'to'; onClose: () => void }) {
  const { station, setStationId, setDestination, fix, locate, locationStatus } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [noRoute, setNoRoute] = useState<string | null>(null)

  // Match every word typed, against the name and the lines ("14 st l").
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = useMemo(() => {
    const list = stations.filter((s) => {
      const hay = `${s.name} ${s.lines.join(' ')}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    })
    if (purpose === 'here' && fix && !words.length) {
      const d = (s: (typeof stations)[number]) => (s.lat == null || s.lon == null ? Infinity : distance(fix, { lat: s.lat, lon: s.lon }))
      return [...list].sort((a, b) => d(a) - d(b))
    }
    return list
  }, [words.join(' '), purpose, fix]) // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (id: string) => {
    if (purpose === 'here') {
      setStationId(id)
      return onClose()
    }
    if (setDestination(id)) {
      onClose()
      navigate('/ride')
    } else setNoRoute(id)
  }

  const nearby = fix ? nearestStation(fix.lat, fix.lon) : null

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={purpose === 'here' ? 'Pick your station' : 'Pick where you’re going'} onClick={onClose}>
      <div className="sheet__panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__head">
          <h2>{purpose === 'here' ? 'Where are you?' : 'Where to?'}</h2>
          <button type="button" className="text-link" onClick={onClose}>
            Done
          </button>
        </div>
        {purpose === 'to' && <p className="sheet__from">From {station.name}</p>}
        <input
          className="sheet__search"
          type="search"
          placeholder={`Search ${stations.length} stations`}
          aria-label="Search stations"
          value={query}
          autoFocus={purpose === 'to'}
          onChange={(e) => {
            setQuery(e.target.value)
            setNoRoute(null)
          }}
        />
        {purpose === 'here' && locationStatus !== 'on' && locationStatus !== 'unavailable' && (
          <button type="button" className="locate-ask locate-ask--sheet" onClick={locate}>
            <Icon name="find-station" size={20} />
            <span>
              <strong>{locationStatus === 'asking' ? 'Finding you…' : 'Use my location'}</strong>
              {locationStatus === 'denied' ? ' is off. Turn it on for this site in Settings › Safari.' : ' to put the nearest stations first.'}
            </span>
          </button>
        )}
        {noRoute && <p className="sheet__note">No train gets there from {station.name} with one change or fewer yet.</p>}
        <ul className="sheet__list">
          {shown.length === 0 && <li className="sheet__empty">No station matches “{query}”.</li>}
          {shown.slice(0, 150).map((s, i) => {
            const route = purpose === 'to' && words.length && i < 12 ? planRide(station, s) : null
            return (
              <li key={s.id}>
                <button type="button" className={`station-row ${s.id === station.id ? 'is-on' : ''}`} onClick={() => pick(s.id)} disabled={purpose === 'to' && s.id === station.id}>
                  <span className="station-row__text">
                    <span className="station-row__name">{s.name}</span>
                    {purpose === 'here' && nearby?.station.id === s.id && <span className="station-row__sub">Nearest to you</span>}
                    {route && (
                      <span className="station-row__sub">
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
    </div>
  )
}
