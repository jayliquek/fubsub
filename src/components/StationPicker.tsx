import { useApp, stations } from '../lib/store'
import { LineBullet } from './LineBullet'

/** "One tap fixes a wrong guess, or pick from a list." */
export function StationPicker({ onClose }: { onClose: () => void }) {
  const { station, setStationId } = useApp()
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="Pick your station" onClick={onClose}>
      <div className="sheet__panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__head">
          <h2>Where are you?</h2>
          <button type="button" className="text-link" onClick={onClose}>
            Done
          </button>
        </div>
        <ul className="sheet__list">
          {stations.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className={`station-row ${s.id === station.id ? 'is-on' : ''}`}
                onClick={() => {
                  setStationId(s.id)
                  onClose()
                }}
              >
                <span className="station-row__name">{s.name}</span>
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
