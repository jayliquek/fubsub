import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Fact } from '../data/types'
import { markSeen, useApp } from '../lib/store'
import { Mosaic } from './Mosaic'
import { factArt } from '../lib/factArt'

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '')
  } catch {
    return u
  }
}

/** Photo cards swiped by hand, with the next card peeking in from the right. */
export function FactCarousel({ facts, tall = false }: { facts: Fact[]; tall?: boolean }) {
  const { hasFound } = useApp()
  const navigate = useNavigate()
  const [open, setOpen] = useState<string | null>(null)

  // FLIP: remember where the art and text were, then after the card opens
  // (or closes) glide them from there, so the mosaic shrinks into the
  // top-left corner and the fact slides up, and the reverse on close.
  const flip = useRef<{ card: HTMLElement; rects: Map<Element, DOMRect> } | null>(null)
  const parts = (card: HTMLElement) => [...card.querySelectorAll('.fact-card__art, .fact-card__text')]
  const setCard = (card: HTMLElement, id: string | null) => {
    flip.current = { card, rects: new Map(parts(card).map((el) => [el, el.getBoundingClientRect()])) }
    if (id) markSeen(id)
    setOpen(id)
    // Opening a card scrolls the tabs up to anchor under the top bar, so the
    // open card gets the whole screen below them.
    if (id) {
      const tabs = document.querySelector('.screen--home .mode-switch')
      const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
      tabs?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
    }
  }
  const openRef = useRef(open)
  openRef.current = open
  const setCardRef = useRef(setCard)
  setCardRef.current = setCard

  // Scroll to open: once the tabs are anchored at the top, keep scrolling
  // (wheel or finger) and the card in view opens. At the top of an open
  // card, pull down and it closes again.
  const rail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = rail.current
    if (!el) return
    let pull = 0
    let lastY: number | null = null
    // Only once the page has come to rest: the same flick that scrolls the
    // page up shouldn't also open a card.
    let restY = window.scrollY
    let rest = 0
    const onPageScroll = () => {
      clearTimeout(rest)
      rest = window.setTimeout(() => (restY = window.scrollY), 300)
    }
    window.addEventListener('scroll', onPageScroll, { passive: true })
    const settled = () => Math.abs(window.scrollY - restY) < 2
    let touchOk = true
    const anchored = () => {
      const tabs = document.querySelector('.screen--home .mode-switch')
      if (!tabs) return false
      const top = parseFloat(getComputedStyle(tabs).top) || 0
      return tabs.getBoundingClientRect().top <= top + 1
    }
    const inView = () => {
      const cards = [...el.querySelectorAll<HTMLElement>('.fact-card')]
      const left = el.getBoundingClientRect().left
      return cards.reduce((best, c) => (Math.abs(c.getBoundingClientRect().left - left) < Math.abs(best.getBoundingClientRect().left - left) ? c : best), cards[0])
    }
    const push = (dy: number) => {
      const id = openRef.current
      if (!id) {
        if (dy <= 0 || !anchored() || !settled()) return (pull = 0)
        pull += dy
        if (pull > 70) {
          pull = 0
          const card = inView()
          if (card?.dataset.id) setCardRef.current(card, card.dataset.id)
        }
        return
      }
      const card = el.querySelector<HTMLElement>('.fact-card.is-open')
      const inner = card?.querySelector<HTMLElement>('.fact-card__inner')
      if (!card || !inner || dy >= 0 || inner.scrollTop > 0 || !settled()) return (pull = 0)
      pull += -dy
      if (pull > 90) {
        pull = 0
        setCardRef.current(card, null)
      }
    }
    const onWheel = (e: WheelEvent) => push(e.deltaY)
    const onStart = (e: TouchEvent) => {
      lastY = e.touches[0].clientY
      pull = 0
      // A drag that starts before the tabs anchor only scrolls the page.
      touchOk = settled() && (anchored() || !!openRef.current)
    }
    const onMove = (e: TouchEvent) => {
      if (lastY === null || !touchOk) return
      const y = e.touches[0].clientY
      push(lastY - y)
      lastY = y
    }
    const onEnd = () => {
      lastY = null
      pull = 0
    }
    el.addEventListener('wheel', onWheel, { passive: true })
    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: true })
    el.addEventListener('touchend', onEnd)
    return () => {
      window.removeEventListener('scroll', onPageScroll)
      clearTimeout(rest)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
    }
  }, [])

  useLayoutEffect(() => {
    const f = flip.current
    flip.current = null
    if (!f || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let textShift = 0
    for (const el of parts(f.card)) {
      const a = f.rects.get(el)
      const b = el.getBoundingClientRect()
      if (!a || !b.width || !b.height) continue
      const sx = a.width / b.width
      const sy = a.height / b.height
      const art = el.classList.contains('fact-card__art')
      if (!art) textShift = a.top - b.top
      el.animate(
        [
          { transformOrigin: 'top left', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)${art ? ` scale(${sx}, ${sy})` : ''}` },
          { transformOrigin: 'top left', transform: 'none' },
        ],
        { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      )
    }
    // The rest of the fact rides up with the text and fades in under it.
    const detail = f.card.querySelector('.fact-card__detail')
    detail?.animate(
      [
        { transform: `translateY(${textShift + 12}px)`, opacity: 0 },
        { transform: `translateY(${textShift * 0.4}px)`, opacity: 0, offset: 0.35 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 480, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    )
  }, [open])

  return (
    <div ref={rail} className={`carousel ${tall ? 'carousel--tall' : ''}`} aria-roledescription="carousel">
      {facts.map((f, i) => {
        const expanded = open === f.id
        const found = hasFound(f.id)
        return (
          <article key={f.id} data-id={f.id} className={`fact-card ${expanded ? 'is-open' : ''}`} aria-label={`Fact ${i + 1} of ${facts.length}`}>
            <div className="fact-card__inner">
              <button type="button" className="fact-card__button" onClick={(e) => setCard(e.currentTarget.closest('.fact-card') as HTMLElement, expanded ? null : f.id)}
                aria-expanded={expanded}>
                <Mosaic data={factArt(f)} className="fact-card__art" />
                <div className="fact-card__body">
                  <p className="fact-card__text">{f.text}</p>
                </div>
              </button>
              {expanded && (
                <div className="fact-card__detail">
                  {f.whereToLook && (
                    <p>
                      <strong>Where to look:</strong> {f.whereToLook}
                    </p>
                  )}
                  <div className="fact-card__found">
                    <button type="button" className={`found-button ${found ? 'is-found' : ''}`} onClick={() => navigate(`/check-in?fact=${encodeURIComponent(f.id)}`)} disabled={found}>
                      {found ? 'Found ✓' : 'Found it'}
                    </button>
                  </div>
                  <p className="fact-card__source">
                    {f.sources.length ? 'Source: ' : 'Source needed'}
                    {f.sources.map((s, n) => (
                      <span key={s}>
                        {n > 0 && ', '}
                        <a href={s} target="_blank" rel="noreferrer">
                          {host(s)}
                        </a>
                      </span>
                    ))}
                    {f.year ? ` · Numbers from ${f.year}` : ''}
                  </p>
                </div>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
