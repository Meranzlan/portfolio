// Smooth, slightly weighted scrolling (Lenis). Off for people who ask for less motion.
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const lenis = calm ? null : new Lenis({ lerp: 0.1, anchors: false })

if (lenis) {
  const tick = (t: number) => {
    lenis.raf(t)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

// Scrolls to an element (leaving room for the floating nav) or to a position in px.
export function scrollToEl(to: HTMLElement | number) {
  if (lenis) lenis.scrollTo(to, { offset: typeof to === 'number' ? 0 : -88 })
  else if (typeof to === 'number') window.scrollTo(0, to)
  else to.scrollIntoView()
}
