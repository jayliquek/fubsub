import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
      <path d="M3 12h15M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" />
    </svg>
  )
}

/** The green arrow button that anchors the bottom of most screens. */
export function GoButton({ to, onClick, children }: { to?: string; onClick?: () => void; children: ReactNode }) {
  const inner = (
    <>
      <span className="go-button__arrow">
        <Arrow />
      </span>
      <span className="go-button__label">{children}</span>
    </>
  )
  return to ? (
    <Link to={to} className="go-button">
      {inner}
    </Link>
  ) : (
    <button type="button" className="go-button" onClick={onClick}>
      {inner}
    </button>
  )
}

export function GridButton() {
  return (
    <Link to="/collection" className="round-button" aria-label="Your collection">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" fill="currentColor" />
      </svg>
    </Link>
  )
}

export function BackButton({ to = '/', label = 'Back', icon = 'arrow' }: { to?: string; label?: string; icon?: 'arrow' | 'close' }) {
  return (
    <Link to={to} className="square-button" aria-label={label}>
      {icon === 'arrow' ? (
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
          <path d="M21 12H6M12 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      )}
    </Link>
  )
}
