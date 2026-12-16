import { useLayoutEffect, useRef, useState } from 'react'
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
  const { addFind, hasFound } = useApp()
  const [open, setOpen] = useState<string | null>(null)

  // FLIP: remember where the art, text and arrow were, then after the card
  // opens (or closes) glide them from there, so the mosaic shrinks into the
  // top-left corner instead of vanishing.
  const flip = useRef<{ card: HTMLElement; rects: Map<Element, DOMRect> } | null>(null)
  const parts = (card: HTMLElement) => [...card.querySelectorAll('.fact-card__art, .fact-card__text, .fact-card__chev')]
  const toggle = (card: HTMLElement, id: string) => {
    flip.current = { card, rects: new Map(parts(card).map((el) => [el, el.getBoundingClientRect()])) }
    setOpen((o) => (o === id ? null : id))
    // Opening a card scrolls the tabs up to anchor under the top bar, so the
    // open card gets the whole screen below them.
    if (open !== id) {
      const tabs = document.querySelector('.screen--home .mode-switch')
      const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
      tabs?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
    }
  }
  useLayoutEffect(() => {
    const f = flip.current
    flip.current = null
    if (!f || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const el of parts(f.card)) {
      const a = f.rects.get(el)
      const b = el.getBoundingClientRect()
      if (!a || !b.width || !b.height) continue
      const sx = a.width / b.width
      const sy = a.height / b.height
      const art = el.classList.contains('fact-card__art')
      el.animate(
        [
          { transformOrigin: 'top left', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)${art ? ` scale(${sx}, ${sy})` : ''}` },
          { transformOrigin: 'top left', transform: 'none' },
        ],
        { duration: 380, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      )
    }
  }, [open])

  return (
    <div className={`carousel ${tall ? 'carousel--tall' : ''}`} aria-roledescription="carousel">
      {facts.map((f, i) => {
        const expanded = open === f.id
        const found = hasFound(f.id)
        return (
          <article key={f.id} className={`fact-card ${expanded ? 'is-open' : ''}`} aria-label={`Fact ${i + 1} of ${facts.length}`}>
            <div className="fact-card__inner">
              <button type="button" className="fact-card__button" onClick={(e) => {
                  markSeen(f.id)
                  toggle(e.currentTarget.closest('.fact-card') as HTMLElement, f.id)
                }} aria-expanded={expanded}>
                <Mosaic data={factArt(f)} className="fact-card__art" />
                <div className="fact-card__body">
                  <p className="fact-card__text">{f.text}</p>
                  <svg className="fact-card__chev" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                    <path d="M3 12h15M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
                  </svg>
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
                    <button type="button" className={`found-button ${found ? 'is-found' : ''}`} onClick={() => addFind({ id: f.id, kind: 'fact' })} disabled={found}>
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
