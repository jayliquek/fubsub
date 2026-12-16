import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GridButton } from '../components/ActionBar'
import { FactCarousel } from '../components/FactCarousel'
import { ModeSwitch } from '../components/ModeSwitch'
import { StationInput } from '../components/StationInput'
import { StationSearch } from '../components/StationSearch'
import { factsForRide, stationById, useApp } from '../lib/store'

export function Riding() {
  const { ride, setMode } = useApp()
  const navigate = useNavigate()
  const [searching, setSearching] = useState(false)
  const next = ride.stops[ride.currentIndex + 1] ?? ride.stops[ride.stops.length - 1]
  const nextStation = stationById(next.stationId)!
  const facts = factsForRide(ride.line, ride.stops.slice(ride.currentIndex).map((s) => s.stationId))

  return (
    <main className="screen screen--riding">
      <header className="panel next-stop">
        <div className="next-stop__label">Next stop</div>
        <div className="next-stop__row">
          <h1 className="next-stop__name">{nextStation.name}</h1>
          {next.time && <span className="next-stop__min">1 min</span>}
        </div>
      </header>

      <ModeSwitch
        value="riding"
        onChange={(m) => {
          setMode(m)
          if (m !== 'riding') navigate('/')
        }}
      />

      <FactCarousel facts={facts} tall />

      <footer className="action-bar">
        <StationInput variant="ride" onSearch={() => setSearching(true)} />
        <GridButton />
      </footer>

      {searching && <StationSearch onClose={() => setSearching(false)} />}
    </main>
  )
}
