import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckInTab } from '../components/CheckInTab'
import { FactCarousel } from '../components/FactCarousel'
import { ModeSwitch } from '../components/ModeSwitch'
import { StationPicker } from '../components/StationPicker'
import { TrainBlocks } from '../components/TrainBlocks'
import { anchorY } from '../lib/homeSnap'
import { useLiveTrains, useNow } from '../lib/live'
import { factsFor, useApp } from '../lib/store'
import { colorOf, inkOn, labelOf, minutesText } from '../lib/trainColor'
import { arrivalsAt } from '../lib/transit'

export function Home() {
  const { station, mode, setMode } = useApp()
  const [picking, setPicking] = useState(false)
  const live = useLiveTrains(station.lines)
  const now = useNow(5000)

  // Fold into the bar: as you scroll, the blocks fade up and the bar fills
  // in with the soonest trains. It follows the scroll position and nothing
  // changes size in the layout, so nothing jumps.
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('snap-home')
    let frame = 0
    const update = () => {
      const end = anchorY()
      const t = end > 0 ? Math.min(1, Math.max(0, window.scrollY / end)) : 0
      root.style.setProperty('--fold', Math.min(1, t / 0.7).toFixed(3))
      root.style.setProperty('--bar', Math.min(1, Math.max(0, (t - 0.45) / 0.45)).toFixed(3))
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      root.classList.remove('snap-home')
      for (const v of ['--fold', '--bar']) root.style.removeProperty(v)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [station.id])

  const arrivals = live.trips ? arrivalsAt(station, live.trips, now) : []
  const facts = factsFor(station, mode)

  return (
    <main className="screen screen--home">
      <h1 className="visually-hidden">{station.name}</h1>
      {/* The same times as below, kept in sight while you read a fact. */}
      <div className="glass-bar" aria-hidden="true">
        {arrivals.slice(0, 4).map((a) => (
          <span key={`${a.line}-${a.dir}`} className="next-chip" style={{ background: `var(${colorOf(a.line)})`, color: inkOn(colorOf(a.line)) }}>
            {labelOf(a.line)} <b>{minutesText(a.at, now)}</b>
          </span>
        ))}
      </div>

      <header className="home-header">
        <span className="home-header__name">Funsub</span>
        <Link to="/collection" className="round-button" aria-label="Your collection">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" fill="currentColor" />
          </svg>
        </Link>
      </header>

      <section className="trains" aria-label="Next trains">
        {arrivals.length > 0 ? (
          <TrainBlocks key={station.id} arrivals={arrivals} now={now} />
        ) : (
          <p className="trains__empty" aria-live="polite">
            {live.error && !live.trips ? 'Live times can’t load right now.' : live.trips ? 'No trains due here right now.' : 'Loading live times…'}
          </p>
        )}
      </section>

      <div className="home-tabs">
        <ModeSwitch value={mode} onChange={setMode} />
      </div>

      {/* Every mode uses the same cards, so switching never moves the page. */}
      <FactCarousel key={`${station.id}-${mode}`} facts={facts} />

      <CheckInTab onSearch={() => setPicking(true)} />

      {picking && <StationPicker onClose={() => setPicking(false)} />}
    </main>
  )
}
