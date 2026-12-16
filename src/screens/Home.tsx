import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DestinationTab } from '../components/DestinationTab'
import { FactCarousel } from '../components/FactCarousel'
import { FlipText } from '../components/FlipText'
import { Icon } from '../components/Icon'
import { LineBullet } from '../components/LineBullet'
import { ModeSwitch } from '../components/ModeSwitch'
import { StationPicker } from '../components/StationPicker'
import { useLiveTrains, useNow } from '../lib/live'
import { factsFor, useApp } from '../lib/store'
import { arrivalsAt, type Dir } from '../lib/transit'

type Arrow = 'right' | 'left' | 'up' | 'down'
const ARROW: Record<Arrow, string> = {
  right: 'M3 12h15M12 5l7 7-7 7',
  left: 'M21 12H6M12 5l-7 7 7 7',
  up: 'M12 21V6M5 12l7-7 7 7',
  down: 'M12 3v15M5 12l7 7 7-7',
}
/** Crosstown lines run east-west, so their arrows point sideways. */
function arrowFor(line: string, dir: Dir): Arrow {
  if (line === 'L' || line === 'GS') return dir === 'N' ? 'left' : 'right'
  if (line === '7') return dir === 'N' ? 'right' : 'left'
  return dir === 'N' ? 'up' : 'down'
}

function DirArrow({ dir }: { dir: Arrow }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d={ARROW[dir]} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" />
    </svg>
  )
}

const minsUntil = (at: number, now: number) => Math.max(0, Math.round((at - now) / 60))

export function Home() {
  const { station, mode, setMode, locationStatus, locate } = useApp()
  const navigate = useNavigate()
  const [picking, setPicking] = useState<null | 'here'>(null)
  const [allTrains, setAllTrains] = useState(false)
  const live = useLiveTrains(station.lines)
  const now = useNow(5000)

  // iOS-style large title: once the station card scrolls under the top
  // edge, a compact glass bar takes its place.
  const headRef = useRef<HTMLHeadingElement>(null)
  const cardRef = useRef<HTMLElement>(null)
  // As you scroll, the card shrinks and fades into the glass bar instead of
  // sliding underneath it, and the page settles on the fact cards.
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('snap-home')
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const el = cardRef.current
        if (!el) return
        const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, el.offsetHeight - 40)))
        el.style.setProperty('--collapse', p.toFixed(3))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      root.classList.remove('snap-home')
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const el = headRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting), { rootMargin: '-8px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Keep trains in the order they first appeared, so columns don't swap
  // places every time the times refresh. New trains join at the end.
  const order = useRef<{ station: string; keys: string[] }>({ station: '', keys: [] })
  const fresh = live.trips ? arrivalsAt(station, live.trips, now) : []
  if (order.current.station !== station.id) order.current = { station: station.id, keys: [] }
  const keyOf = (a: (typeof fresh)[number]) => `${a.line}-${a.dir}`
  const liveKeys = new Set(fresh.map(keyOf))
  order.current.keys = [...order.current.keys.filter((k) => liveKeys.has(k)), ...fresh.map(keyOf).filter((k) => !order.current.keys.includes(k))]
  const arrivals = [...fresh].sort((a, b) => order.current.keys.indexOf(keyOf(a)) - order.current.keys.indexOf(keyOf(b)))
  const renderArrival = (a: (typeof arrivals)[number]) => (
    <div key={`${a.line}-${a.dir}`} className="arrival">
      <div className="arrival__top">
        <LineBullet line={a.line} />
        <DirArrow dir={arrowFor(a.line, a.dir)} />
      </div>
      <div className="arrival__min">
        <FlipText value={minsUntil(a.at, now) === 0 ? 'Now' : `${minsUntil(a.at, now)}m`} />
      </div>
      <div className="arrival__to">{a.headsign}</div>
    </div>
  )
  const next = arrivals[0]
  const facts = factsFor(station, mode)

  return (
    <main className="screen screen--home">
      <div className={`glass-bar ${compact ? 'is-on' : ''}`} aria-hidden={!compact}>
        <span className="glass-bar__name">{station.name}</span>
        {next && (
          <span className="glass-bar__next">
            <LineBullet line={next.line} size="sm" /> {minsUntil(next.at, now) === 0 ? 'Now' : `${minsUntil(next.at, now)}m`}
          </span>
        )}
        <button type="button" className="icon-button icon-button--sm" aria-label="Change station" tabIndex={compact ? 0 : -1} onClick={() => setPicking('here')}>
          <Icon name="find-station" size={20} />
        </button>
      </div>

      <section ref={cardRef} className="panel here-card" aria-label="Your station and next trains">
        <div className="here-card__head">
          <div className="here-card__top">
            <span className="here-card__label">{locationStatus === 'on' ? 'You’re at' : 'Your station'}</span>
            <button type="button" className="icon-button icon-button--sm" aria-label="Change station" onClick={() => setPicking('here')}>
              <Icon name="find-station" size={20} />
            </button>
          </div>
          <h1 ref={headRef} className="here-card__name">
            {station.name}
          </h1>
        </div>

        {locationStatus === 'unknown' && (
          <button type="button" className="locate-ask" onClick={locate}>
            <Icon name="find-station" size={20} />
            <span>
              <strong>Use my location</strong> to find the station you’re at. It stays on your phone.
            </span>
          </button>
        )}
        {locationStatus === 'asking' && <p className="locate-note">Finding your station…</p>}

        {arrivals.length > 0 ? (
          <button type="button" className={`arrivals ${allTrains ? 'is-all' : ''}`} onClick={() => setAllTrains((v) => !v)} aria-expanded={allTrains} aria-label="Next trains. Tap for more.">
            <div className="arrivals__grid">{arrivals.slice(0, 3).map(renderArrival)}</div>
            {arrivals.length > 3 && (
              <div className="arrivals__more" aria-hidden={!allTrains}>
                <div className="arrivals__grid arrivals__grid--more">{arrivals.slice(3).map(renderArrival)}</div>
              </div>
            )}
          </button>
        ) : (
          <p className="arrivals__empty" aria-live="polite">
            {live.error && !live.trips ? 'Live times can’t load right now.' : live.trips ? 'No trains due here right now.' : 'Loading live times…'}
          </p>
        )}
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
        <FactCarousel key={station.id} facts={facts} />
      )}

      <DestinationTab />

      {picking && <StationPicker purpose={picking} onClose={() => setPicking(null)} />}
    </main>
  )
}
