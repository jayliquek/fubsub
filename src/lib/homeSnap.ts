/**
 * Home rests in two places: the full station card at the top, or the tabs
 * anchored under the bar. A flick or wheel goes straight to the other one in
 * one short move, instead of riding out the browser's long scroll momentum.
 */
const GLIDE_MS = 200
/** Light ease: leaves at full speed and only softens at the very end. */
const ease = (p: number) => 1 - (1 - p) ** 1.6

const tabsEl = () => document.querySelector<HTMLElement>('.screen--home .mode-switch')

/** Scroll position where the tabs lock under the bar. */
export function anchorY() {
  const tabs = tabsEl()
  if (!tabs) return 0
  const at = tabs.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(tabs).top) || 0)
  return Math.max(0, Math.min(at, document.documentElement.scrollHeight - window.innerHeight))
}

let frame = 0
let gliding = false

function stop() {
  cancelAnimationFrame(frame)
  gliding = false
}

export function glideTo(to: number) {
  stop()
  const from = window.scrollY
  if (Math.abs(to - from) < 1) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return window.scrollTo(0, to)
  // Less distance left (after a drag) takes less time, so the speed feels the same.
  const ms = Math.max(110, GLIDE_MS * Math.min(1, Math.abs(to - from) / 240))
  const start = performance.now()
  gliding = true
  const step = (now: number) => {
    const p = Math.min(1, Math.max(0, (now - start) / ms))
    window.scrollTo(0, from + (to - from) * ease(p))
    if (p < 1) frame = requestAnimationFrame(step)
    else gliding = false
  }
  frame = requestAnimationFrame(step)
}

export function watchHomeSnap() {
  /** Can the page itself move this way? If not, the gesture belongs to the cards. */
  const canMove = (dy: number, target: EventTarget | null) => {
    const el = target as Element | null
    if (el?.closest?.('.sheet')) return false
    if (dy > 0) return window.scrollY < anchorY() - 1
    return dy < 0 && window.scrollY > 1 && !el?.closest?.('.fact-card.is-open')
  }

  // ---------- Wheel and trackpad ----------
  // A trackpad keeps sending momentum after the fingers lift. Swallow the rest
  // of that flick so it doesn't go on to open a card.
  let flick = 0
  let lastWheel = 0
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return
    const dir = Math.sign(e.deltaY)
    const sameFlick = flick === dir && e.timeStamp - lastWheel < 140
    lastWheel = e.timeStamp
    if (!sameFlick) {
      flick = 0
      if (!canMove(e.deltaY, e.target)) return
      flick = dir
      glideTo(dir > 0 ? anchorY() : 0)
    }
    e.preventDefault()
    e.stopPropagation()
  }

  // ---------- Touch: the page follows the finger, then snaps on release ----------
  let touch: { x: number; y: number; scroll: number; anchor: number; mine: boolean | null; at: number; v: number } | null = null
  const onStart = (e: TouchEvent) => {
    if (e.touches.length > 1) return onEnd()
    if ((e.target as Element).closest?.('.swipe-bar')) return // that finger is checking in
    const t = e.touches[0]
    touch = { x: t.clientX, y: t.clientY, scroll: window.scrollY, anchor: anchorY(), mine: null, at: e.timeStamp, v: 0 }
  }
  const onMove = (e: TouchEvent) => {
    if (!touch) return
    const t = e.touches[0]
    if (touch.mine === null) {
      const dx = t.clientX - touch.x
      const dy = touch.y - t.clientY
      if (!dx && !dy) return
      touch.mine = e.cancelable && Math.abs(dy) > Math.abs(dx) && canMove(dy, e.target)
      if (touch.mine) {
        stop()
        touch.scroll = window.scrollY
        touch.y = t.clientY + Math.sign(dy) // keep the first pixel of travel
      }
    }
    if (!touch.mine) return
    e.preventDefault()
    const y = Math.max(0, Math.min(touch.anchor, touch.scroll + touch.y - t.clientY))
    const dt = Math.max(1, e.timeStamp - touch.at)
    touch.v = 0.6 * ((y - window.scrollY) / dt) + 0.4 * touch.v
    touch.at = e.timeStamp
    window.scrollTo(0, y)
  }
  const onEnd = () => {
    const was = touch
    touch = null
    if (!was?.mine) return
    // A flick goes the way it was thrown; a slow drag goes to the nearer end.
    const down = Math.abs(was.v) > 0.15 ? was.v > 0 : window.scrollY > was.anchor / 2
    glideTo(down ? was.anchor : 0)
  }

  // Anything else that scrolls (keyboard, scrollbar) still ends on a resting place.
  let rest = 0
  const onScroll = () => {
    clearTimeout(rest)
    rest = window.setTimeout(() => {
      if (gliding || touch) return
      const y = window.scrollY
      const end = anchorY()
      if (y > 1 && y < end - 1) glideTo(y > end / 2 ? end : 0)
    }, 120)
  }

  const active = { passive: false, capture: true }
  window.addEventListener('wheel', onWheel, active)
  window.addEventListener('touchstart', onStart, { passive: true })
  window.addEventListener('touchmove', onMove, active)
  window.addEventListener('touchend', onEnd)
  window.addEventListener('touchcancel', onEnd)
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    stop()
    clearTimeout(rest)
    window.removeEventListener('wheel', onWheel, active)
    window.removeEventListener('touchstart', onStart)
    window.removeEventListener('touchmove', onMove, active)
    window.removeEventListener('touchend', onEnd)
    window.removeEventListener('touchcancel', onEnd)
    window.removeEventListener('scroll', onScroll)
  }
}
