import { useMemo, useState } from 'react'
import { useApp, stations, nearestStation } from '../lib/store'
import { distance } from '../lib/transit'
import { Icon } from './Icon'
import { LineBullet } from './LineBullet'

/** Pick the station you're at. Searches all MTA stations; with location on, the closest come first. */
export function StationPicker({ onClose }: { onClose: () => void }) {
  const { station, setStationId, fix, locate, locationStatus } = useApp()
  const [query, setQuery] = useState('')

  // Match every word typed, against the name and the lines ("14 st l").
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = useMemo(() => {
    const list = stations.filter((s) => {
      const hay = `${s.name} ${s.lines.join(' ')}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    })
    if (fix && !words.length) {
      const d = (s: (typeof stations)[number]) => (s.lat == null || s.lon == null ? Infinity : distance(fix, { lat: s.lat, lon: s.lon }))
      return [...list].sort((a, b) => d(a) - d(b))
    }
    return list
  }, [words.join(' '), fix]) // eslint-disable-line react-hooks/exhaustive-deps

  const nearby = fix ? nearestStation(fix.lat, fix.lon) : null

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="Pick your station" onClick={onClose}>
      <div className="sheet__panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__head">
          <h2>Where are you?</h2>
          <button type="button" className="text-link sheet__done" onClick={onClose}>
            Done
          </button>
        </div>
        <input
          className="sheet__search"
          type="search"
          placeholder={`Search ${stations.length} stations`}
          aria-label="Search stations"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {locationStatus !== 'on' && locationStatus !== 'unavailable' && (
          <button type="button" className="locate-ask locate-ask--sheet" onClick={locate}>
            <Icon name="find-station" size={20} />
            <span>
              <strong>{locationStatus === 'asking' ? 'Finding you…' : 'Use my location'}</strong>
              {locationStatus === 'denied' ? ' is off. Turn it on for this site in Settings › Safari.' : ' to put the nearest stations first.'}
            </span>
          </button>
        )}
        <ul className="sheet__list">
          {shown.length === 0 && <li className="sheet__empty">No station matches “{query}”.</li>}
          {shown.slice(0, 150).map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className={`station-row ${s.id === station.id ? 'is-on' : ''}`}
                onClick={() => {
                  setStationId(s.id)
                  onClose()
                }}
              >
                <span className="station-row__text">
                  <span className="station-row__name">{s.name}</span>
                  {nearby?.station.id === s.id && <span className="station-row__sub">Nearest to you</span>}
                </span>
                <span className="bullets bullets--sm">
                  {s.lines.map((l) => (
                    <LineBullet key={l} line={l} size="sm" />
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
