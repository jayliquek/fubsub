import { useEffect, useRef, useState } from 'react'

/**
 * Text that flips like a split-flap board when it changes: the old value
 * folds away at the top while the new one drops in. Each character flips
 * on its own, so "5 min" → "4 min" only turns the 5.
 */
export function FlipText({ value, className }: { value: string; className?: string }) {
  const prev = useRef(value)
  const [from, setFrom] = useState(value)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (prev.current === value) return
    setFrom(prev.current)
    setTick((t) => t + 1)
    prev.current = value
  }, [value])

  // Line characters up from the right, so "10m" → "9m" flips the digits only.
  const chars = [...value]
  const shift = from.length - value.length
  const old = chars.map((_, i) => from[i + shift] ?? ' ')
  return (
    <span className={`flip-text ${className ?? ''}`} aria-label={value}>
      {chars.map((ch, i) =>
        ch === old[i] || tick === 0 ? (
          <span key={i} className="flip-text__ch" aria-hidden="true">
            {ch === ' ' ? ' ' : ch}
          </span>
        ) : (
          <span key={`${i}-${tick}`} className="flip-text__ch is-flipping" aria-hidden="true">
            <span className="flip-text__old">{old[i] === ' ' ? ' ' : old[i]}</span>
            <span className="flip-text__new">{ch === ' ' ? ' ' : ch}</span>
          </span>
        ),
      )}
    </span>
  )
}
