import { useState } from 'react'
import { BackButton, GoButton } from '../components/ActionBar'
import { LineBullet } from '../components/LineBullet'
import { Mosaic } from '../components/Mosaic'
import { stationById, useApp } from '../lib/store'

// Sample map positions for the L from Union Sq to Bedford Av. A real version
// draws from station lat/lon; this is hand-placed to match the mockup.
const POS: Record<string, [number, number]> = {
  '602': [62, 132],
  '118': [98, 150],
  '119': [134, 168],
  '120': [326, 318],
}

function RideMap({ stopIds }: { stopIds: string[] }) {
  const pts = stopIds.map((id) => POS[id]).filter(Boolean)
  const path = `M${pts[0][0]} ${pts[0][1]} L${pts[2][0]} ${pts[2][1]} Q 230 220 ${pts[3][0]} ${pts[3][1]}`
  return (
    <svg className="ride-map__svg" viewBox="0 0 400 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="360" fill="#2b2b2b" />
      {/* East River */}
      <path d="M250 0 C 230 40 260 70 230 110 C 200 150 210 190 250 230 C 280 260 300 300 290 360 L 360 360 C 350 300 330 250 300 210 C 270 170 270 130 300 90 C 320 60 330 30 330 0 Z" fill="#141c36" />
      <path d="M300 0 C 330 30 360 40 400 30 L400 0Z" fill="#141c36" />
      <text x="232" y="182" fill="#8ea0d8" fontSize="12">East River</text>
      {/* Faint other lines */}
      <g fill="none" strokeWidth="3" opacity="0.5">
        <path d="M0 220 L 50 170 L 90 120 L 120 40 L 130 0" stroke="#a4632e" />
        <path d="M20 360 L 30 260 L 70 200 L 100 80 L 110 0" stroke="#b0892c" />
        <path d="M40 0 L 70 60 L 60 140 L 30 230" stroke="#2c7a46" />
        <path d="M0 80 L 62 132" stroke="#6a6a6a" />
        <path d="M150 240 L 200 330 L 220 360" stroke="#8b5a2b" />
        <path d="M360 60 L 380 140 L 375 250 L 360 360" stroke="#6b7b2e" />
        <path d="M0 300 L 80 270 L 130 300 L 160 360" stroke="#8b5a2b" />
      </g>
      <g fill="#555">
        {[[30, 40], [70, 100], [120, 80], [180, 120], [40, 250], [100, 260], [160, 280], [370, 120], [378, 200], [366, 300], [200, 330]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" />
        ))}
      </g>
      <path d={path} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      {pts.slice(0, 3).map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r="6" fill="#fff" stroke="#111" strokeWidth="2.5" />
      ))}
      <g fontSize="13" fontWeight="700" fill="#fff" paintOrder="stroke" stroke="#2b2b2b" strokeWidth="3">
        <text x={pts[0][0] + 10} y={pts[0][1] - 12}>14 St-Union Sq</text>
        <text x={pts[1][0] - 40} y={pts[1][1] + 16}>3 Av</text>
        <text x={pts[2][0] - 34} y={pts[2][1] + 22}>1 Av</text>
        <text x={pts[3][0] - 92} y={pts[3][1] + 4}>Bedford Av</text>
      </g>
      <circle cx={pts[3][0]} cy={pts[3][1] - 4} r="16" fill="#a7a9ac" stroke="#fff" strokeWidth="3" />
      <text x={pts[3][0]} y={pts[3][1] + 1} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0b0b0b">L</text>
    </svg>
  )
}

export function Ride() {
  const { ride } = useApp()
  const [current, setCurrent] = useState(ride.currentIndex)
  const dest = stationById(ride.toId)!
  const last = ride.stops.length - 1

  return (
    <main className="screen screen--ride">
      <header className="top-bar">
        <BackButton />
        <LineBullet line={ride.line} />
        <h1 className="top-bar__title">to {dest.name}</h1>
      </header>

      {ride.stops.every((s) => POS[s.stationId]) ? (
        <section className="panel ride-map">
          <RideMap stopIds={ride.stops.map((s) => s.stationId)} />
          <h2 className="ride-map__title">You’re here</h2>
        </section>
      ) : (
        <section className="panel ride-note">
          <p>The stops between load once the app has the MTA schedule. For now, here are both ends of your ride.</p>
        </section>
      )}

      <section className="panel stops" aria-label="Stops on this ride">
        <ol className="stops__list">
          {ride.stops.map((s, i) => {
            const st = stationById(s.stationId)!
            const isDest = i === last
            const passed = i < current
            return (
              <li key={s.stationId} className={`stop ${isDest ? 'is-dest' : ''} ${passed ? 'is-passed' : ''} ${i === current ? 'is-current' : ''}`}>
                <button type="button" className="stop__button" onClick={() => setCurrent(i)} aria-label={`${st.name}. Tap if you are here.`}>
                  <span className="stop__thumb">
                    <Mosaic tile={s.tile ?? 'bare-wall'} animate={false} />
                  </span>
                  <span className="stop__text">
                    <span className="stop__name">{st.name}</span>
                    <span className="stop__time">{isDest ? 'Get off here' : i === current ? `You’re here${s.time ? ` · ${s.time}` : ''}` : s.time}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>

      <footer className="action-bar">
        <GoButton to="/check-in">Check in at {dest.name}</GoButton>
      </footer>
    </main>
  )
}
