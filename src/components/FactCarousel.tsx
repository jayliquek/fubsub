import { useState } from 'react'
import type { Fact } from '../data/types'
import { Mosaic } from './Mosaic'

/** Photo cards swiped by hand, with the next card peeking in from the right. */
export function FactCarousel({ facts, tall = false }: { facts: Fact[]; tall?: boolean }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div className={`carousel ${tall ? 'carousel--tall' : ''}`} aria-roledescription="carousel">
      {facts.map((f, i) => {
        const expanded = open === f.id
        return (
          <article key={f.id} className={`fact-card ${expanded ? 'is-open' : ''}`} aria-label={`Fact ${i + 1} of ${facts.length}`}>
            <button type="button" className="fact-card__button" onClick={() => setOpen(expanded ? null : f.id)} aria-expanded={expanded}>
              <Mosaic tile={f.tile ?? 'bare-wall'} className="fact-card__art" />
              <div className="fact-card__body">
                <p className="fact-card__text">{f.text}</p>
                <svg className="fact-card__chev" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                  <path d="M3 12h15M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" />
                </svg>
              </div>
              {expanded && (
                <div className="fact-card__detail">
                  {f.detail && <p>{f.detail}</p>}
                  <p className="fact-card__source">
                    {f.source ? `Source: ${f.source}` : 'Source needed'}
                    {f.year ? ` · Data from ${f.year}` : ''}
                  </p>
                </div>
              )}
            </button>
          </article>
        )
      })}
    </div>
  )
}
