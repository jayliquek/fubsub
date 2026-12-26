/** Scroll position where the tabs lock under the top bar. */
export function anchorY() {
  const tabs = document.querySelector<HTMLElement>('.home-tabs')
  if (!tabs) return 0
  const at = tabs.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(tabs).top) || 0)
  return Math.max(0, Math.min(at, document.documentElement.scrollHeight - window.innerHeight))
}
