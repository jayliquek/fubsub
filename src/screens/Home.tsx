import { Icon } from '../components/Icon'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GoButton, GridButton } from '../components/ActionBar'
import { FactCarousel } from '../components/FactCarousel'
import { LineBullet } from '../components/LineBullet'
import { ModeSwitch } from '../components/ModeSwitch'
import { StationPicker } from '../components/StationPicker'
import type { Arrival } from '../data/types'
import { factsFor, useApp } from '../lib/store'

const ARROW: Record<Arrival['arrow'], string> = {
  right: 'M3 12h15M12 5l7 7-7 7',
  left: 'M21 12H6M12 5l-7 7 7 7',
  up: 'M12 21V6M5 12l7-7 7 7',
  down: 'M12 3v15M5 12l7 7 7-7',
}

function DirArrow({ dir }: { dir: Arrival['arrow'] }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d={ARROW[dir]} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" />
    </svg>
  )
}

export function Home() {
  const { station, mode, setMode, arrivals, statuses } = useApp()
  const navigate = useNavigate()
  const [picking, setPicking] = useState(false)
  const [allTrains, setAllTrains] = useState(false)

  const delays = statuses.filter((s) => s.level !== 'good' && station.lines.includes(s.line))
  const serious = delays.find((d) => d.level === 'serious')
  const shown = allTrains ? arrivals : arrivals.slice(0, 3)

  const facts = factsFor(station, mode)

  return (
    <main className="screen screen--home">
      <header className="panel station-head">
        <h1 className="station-head__name">{station.name}</h1>
        <div className="station-head__row">
          <div className="bullets">
            {station.lines.map((l) => (
              <LineBullet key={l} line={l} />
            ))}
          </div>
          <button type="button" className="icon-button" aria-label="Change station" onClick={() => setPicking(true)}>
            <Icon name="find-station" size={24} />
          </button>
        </div>
      </header>

      {serious && (
        <section className="panel alert alert--serious" role="alert">
          <LineBullet line={serious.line} size="sm" /> {serious.summary}
        </section>
      )}

      <section className="panel arrivals" aria-label="Next trains">
        <button type="button" className={`arrivals__grid ${allTrains ? 'is-all' : ''}`} onClick={() => setAllTrains((v) => !v)} aria-expanded={allTrains}>
          {shown.map((a, i) => (
            <div key={`${a.line}-${a.direction}-${i}`} className="arrival">
              <div className="arrival__top">
                <LineBullet line={a.line} />
                <DirArrow dir={a.arrow} />
              </div>
              <div className="arrival__min">{a.minutes} min</div>
              <div className="arrival__to">{a.headsign}</div>
            </div>
          ))}
        </button>
        {delays.filter((d) => d.level === 'delays').map((d) => (
          <p key={d.line} className="arrivals__delay">
            <LineBullet line={d.line} size="sm" /> {d.summary}
          </p>
        ))}
      </section>

      <ModeSwitch
        value={mode}
        onChange={(m) => {
          if (m === 'riding') navigate('/riding')
          setMode(m)
        }}
      />

      {mode === 'walking' ? (
        <section className="panel walking-line" aria-live="polite">
          <p>{facts[0]?.text}</p>
        </section>
      ) : (
        <FactCarousel facts={facts} />
      )}

      <footer className="action-bar">
        <GoButton to="/ride">Where to?</GoButton>
        <GridButton />
      </footer>

      {picking && <StationPicker onClose={() => setPicking(false)} />}
    </main>
  )
}
