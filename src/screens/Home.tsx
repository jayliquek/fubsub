import { useEffect, useRef, useState } from 'react'
import { CheckInTab } from '../components/CheckInTab'
import { FactCarousel } from '../components/FactCarousel'
import { FlipText } from '../components/FlipText'
import { Icon } from '../components/Icon'
import { LineBullet } from '../components/LineBullet'
import { ModeSwitch } from '../components/ModeSwitch'
import { StationPicker } from '../components/StationPicker'
import { watchHomeSnap } from '../lib/homeSnap'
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
  const [picking, setPicking] = useState<null | 'here'>(null)
  const [allTrains, setAllTrains] = useState(false)
  const live = useLiveTrains(station.lines)
  const now = useNow(5000)

  // Fold into the bar: as you scroll, the train times fold up, the big
  // name shrinks toward the bar's title spot and hands off to it, and the
  // bar fills in behind. All of it follows the scroll position frame by
  // frame and nothing changes size in the layout, so nothing jumps.
  const headRef = useRef<HTMLHeadingElement>(null)
  const cardRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const root = document.documentElement
    const unsnap = watchHomeSnap()
    let frame = 0
    const clamp = (v: number) => Math.min(1, Math.max(0, v))
    const update = () => {
      const card = cardRef.current
      const name = headRef.current
      const bar = barRef.current
      const title = bar?.querySelector<HTMLElement>('.glass-bar__name')
      if (!card || !name || !bar || !title) return
      const y = window.scrollY
      // The fold is done early in the scroll it takes the tabs to reach their
      // anchored spot under the bar, so nothing lingers while they lock.
      const tabs = document.querySelector<HTMLElement>('.screen--home .mode-switch')
      const cardTop = card.getBoundingClientRect().top + y
      const anchorAt = tabs ? Math.max(1, tabs.getBoundingClientRect().top + y - (parseFloat(getComputedStyle(tabs).top) || 0)) : card.offsetHeight
      const t = clamp(y / anchorAt)
      // Where the name sits on the page with no scroll, and where the bar's title is.
      const nameTop = cardTop + (name.offsetTop - card.offsetTop)
      // Shrinking finishes at the handoff, so the two titles match exactly.
      const k = clamp(t / 0.7)
      const scale = 1 - k * (1 - parseFloat(getComputedStyle(title).fontSize) / parseFloat(getComputedStyle(name).fontSize))
      const tr = title.getBoundingClientRect()
      // centre the shrinking name on the bar title's line
      const target = tr.top + tr.height / 2 - (name.offsetHeight * scale) / 2
      // The name rides up with the card until it reaches the title spot, then
      // holds there, shrinking to the bar's size as the card folds away.
      const hold = Math.max(0, y - (nameTop - target))
      const nameLeft = card.getBoundingClientRect().left + (name.offsetLeft - card.offsetLeft)
      const dx = k * (tr.left - nameLeft)
      name.style.transform = `translate(${dx}px, ${hold}px) scale(${scale})`
      // They sit on top of each other by then, so swap in one frame: a
      // crossfade would show the name twice.
      const swapped = k >= 1
      name.style.opacity = swapped ? '0' : '1'
      root.style.setProperty('--fold', clamp(t / 0.5).toFixed(3))
      // the bar's glass fills as the card's top edge slides up under it
      root.style.setProperty('--bar', clamp((y - cardTop) / Math.max(1, (anchorAt - cardTop) * 0.5)).toFixed(3))
      root.style.setProperty('--bar-title', swapped ? '1' : '0')
      root.style.setProperty('--bar-side', clamp((t - 0.45) / 0.25).toFixed(3))
      setCompact(t >= 0.99) // the anchor can fall on a fraction of a pixel
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      unsnap()
      for (const v of ['--fold', '--bar', '--bar-title', '--bar-side']) root.style.removeProperty(v)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [station.id])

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
      <div ref={barRef} className={`glass-bar ${compact ? 'is-on' : ''}`} aria-hidden={!compact}>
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
        onChange={setMode}
      />

      {/* Every mode uses the same cards, so switching never moves the page. */}
      <FactCarousel key={`${station.id}-${mode}`} facts={facts} />

      <CheckInTab />

      {picking && <StationPicker onClose={() => setPicking(null)} />}
    </main>
  )
}
