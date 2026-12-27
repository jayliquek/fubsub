import { useRef, useState, type ReactNode } from 'react'

/**
 * Swipe to act, like swiping a MetroCard: drag the arrow along the bar and
 * it fills green behind you. Let go near the end and it completes; earlier
 * and it slides back. Enter also works, for people who can't drag, and so does
 * a tap unless `tapToFinish` is off: then a tap only nudges the arrow, to show
 * that it slides.
 */
export function SwipeBar({
  label,
  ariaLabel = typeof label === 'string' ? label : undefined,
  className = '',
  tapToFinish = true,
  onTap,
  onComplete,
}: {
  label: ReactNode
  ariaLabel?: string
  className?: string
  tapToFinish?: boolean
  /** A tap that didn't finish (tapToFinish off), e.g. to show a hint. */
  onTap?: () => void
  onComplete: () => void
}) {
  const track = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLSpanElement>(null)
  const start = useRef<{ x: number; max: number; from: number; moved: number } | null>(null)
  const [x, setX] = useState(0)
  const [max, setMax] = useState(1)
  const [state, setState] = useState<'idle' | 'drag' | 'done'>('idle')
  const KNOB = 56

  // Where the label starts and ends along the bar, so it fades exactly while
  // the arrow is passing over it (see .swipe-bar__label).
  const [span, setSpan] = useState({ from: 9998, to: 9999 })
  const measure = () => {
    if (!track.current || !text.current) return
    const bar = track.current.getBoundingClientRect()
    const word = text.current.getBoundingClientRect()
    setSpan({ from: word.left - bar.left, to: word.right - bar.left })
  }

  const finish = (to = max) => {
    measure()
    setState('done')
    setX(to)
    // Let the fill land before the camera opens.
    window.setTimeout(onComplete, 260)
  }

  return (
    <div
      ref={track}
      className={`swipe-bar is-${state} ${className}`}
      style={{ ['--x' as string]: x, ['--text-from' as string]: span.from, ['--text-to' as string]: span.to }}
      onPointerDown={(e) => {
        if (state === 'done' || !track.current) return
        const m = track.current.clientWidth - KNOB - 4
        setMax(m)
        measure()
        start.current = { x: e.clientX - x, max: m, from: e.clientX, moved: 0 }
        setState('drag')
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!start.current) return
        start.current.moved = Math.max(start.current.moved, Math.abs(e.clientX - start.current.from))
        setX(Math.max(0, Math.min(start.current.max, e.clientX - start.current.x)))
      }}
      onPointerUp={(e) => {
        if (!start.current) return
        const { max: m, moved } = start.current
        // Where the finger let go, which can be newer than the last render.
        const at = Math.max(0, Math.min(m, e.clientX - start.current.x))
        const tapped = moved < 6
        // Past 80% completes; a plain tap (barely moved) can complete too.
        const done = at > m * 0.8 || (tapped && tapToFinish)
        start.current = null
        if (done) finish(m)
        else {
          setState('idle')
          setX(tapped ? 30 : 0)
          if (tapped) onTap?.()
          if (tapped) window.setTimeout(() => !start.current && setX((now) => (now === 30 ? 0 : now)), 180)
        }
      }}
      onPointerCancel={() => {
        start.current = null
        setState('idle')
        setX(0)
      }}
    >
      <span className="swipe-bar__fill" aria-hidden="true" />
      <span className="swipe-bar__label" aria-hidden="true">
        <span ref={text}>{label}</span>
      </span>
      <button
        type="button"
        className="swipe-bar__knob"
        aria-label={ariaLabel}
        onClick={(e) => {
          // Keyboard (Enter / Space) activation; pointer taps are handled above.
          if (e.detail === 0 && state === 'idle') finish((track.current?.clientWidth ?? KNOB) - KNOB - 4)
        }}
      >
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
          <path d="M3 12h15M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" />
        </svg>
      </button>
    </div>
  )
}
