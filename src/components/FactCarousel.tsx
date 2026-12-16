import { useState } from 'react'
import type { Fact } from '../data/types'
import { markSeen, setOf, useApp } from '../lib/store'
import { Mosaic } from './Mosaic'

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

  return (
    <div className={`carousel ${tall ? 'carousel--tall' : ''}`} aria-roledescription="carousel">
      {facts.map((f, i) => {
        const expanded = open === f.id
        const set = setOf(f)
        const found = hasFound(f.id)
        const foundInSet = set ? set.factIds.filter((id) => hasFound(id)).length : 0
        return (
          <article key={f.id} className={`fact-card ${expanded ? 'is-open' : ''}`} aria-label={`Fact ${i + 1} of ${facts.length}`}>
            <div className="fact-card__inner">
              <button type="button" className="fact-card__button" onClick={() => {
                  markSeen(f.id)
                  setOpen(expanded ? null : f.id)
                }} aria-expanded={expanded}>
                <Mosaic tile={f.tile ?? 'bare-wall'} className="fact-card__art" />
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
                    {set && (
                      <span className="fact-card__set">
                        {foundInSet} of {set.factIds.length} found · {set.name}
                      </span>
                    )}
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
